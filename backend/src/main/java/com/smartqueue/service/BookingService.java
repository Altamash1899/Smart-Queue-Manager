package com.smartqueue.service;

import com.smartqueue.dto.*;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ConflictException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.model.*;
import com.smartqueue.repository.BookingRepository;
import com.smartqueue.repository.SlotOccupancyRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.ArrayList;
import java.util.List;

@Component
public class BookingService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("uuuu-MM-dd").withResolverStyle(ResolverStyle.STRICT);
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm").withResolverStyle(ResolverStyle.STRICT);
    private static final DateTimeFormatter DISPLAY_TIME = DateTimeFormatter.ofPattern("HH:mm");

    private final BookingRepository bookingRepository;
    private final SlotOccupancyRepository slotOccupancyRepository;
    private final ServiceManagementService serviceManagementService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final AdminNotificationService adminNotificationService;

    @Value("${app.booking.open-hour:9}")
    private int openHour;

    @Value("${app.booking.close-hour:17}")
    private int closeHour;

    @Value("${app.booking.max-days-ahead:30}")
    private int maxDaysAhead;

    public BookingService(BookingRepository bookingRepository,
                          SlotOccupancyRepository slotOccupancyRepository,
                          ServiceManagementService serviceManagementService,
                          NotificationService notificationService,
                          UserRepository userRepository,
                          AdminNotificationService adminNotificationService) {
        this.bookingRepository = bookingRepository;
        this.slotOccupancyRepository = slotOccupancyRepository;
        this.serviceManagementService = serviceManagementService;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.adminNotificationService = adminNotificationService;
    }

    // ------------------------------------------------------------------
    // Availability
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public DayAvailabilityResponse getAvailability(Long serviceId, String dateStr) {
        Service service = serviceManagementService.findService(serviceId);
        LocalDate date = parseDate(dateStr);

        LocalDate today = LocalDate.now();
        LocalDate maxDate = today.plusDays(maxDaysAhead);

        LocalDateTime now = LocalDateTime.now();
        List<SlotInfo> slots = new ArrayList<>();

        for (int hour = openHour; hour < closeHour; hour++) {
            LocalTime start = LocalTime.of(hour, 0);
            LocalTime end = hour + 1 == 24 ? LocalTime.of(23, 59, 59) : LocalTime.of(hour + 1, 0);

            boolean booked = slotOccupancyRepository.existsById(new SlotOccupancyId(serviceId, date, start));
            boolean past = date.atTime(start).isBefore(now);
            boolean inWindow = !date.isBefore(today) && !date.isAfter(maxDate);
            boolean available = !booked && !past && inWindow;

            slots.add(new SlotInfo(start.format(DISPLAY_TIME), end.format(DISPLAY_TIME), booked, available));
        }

        return new DayAvailabilityResponse(
                date.format(DATE_FMT),
                service.getServiceName(),
                slots,
                today.format(DATE_FMT),
                maxDate.format(DATE_FMT)
        );
    }

    // ------------------------------------------------------------------
    // Create
    // ------------------------------------------------------------------

    @Transactional
    public BookingResponse create(Long userId, BookingRequest request) {
        Service service = serviceManagementService.findService(request.getServiceId());
        if (!Boolean.TRUE.equals(service.getActive())) {
            throw new BadRequestException("Selected service is not available");
        }

        LocalDate date = parseDate(request.getDate());
        LocalTime start = parseStartTime(request.getStartTime());
        LocalTime end = validateSlot(service, date, start);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        SlotOccupancyId slotKey = new SlotOccupancyId(service.getId(), date, start);

        // The occupancy row's composite primary key is the concurrency guard:
        // if two users confirm the same slot simultaneously, the second insert
        // violates the key and is translated into a 409 for the client.
        // insertFresh uses persist() (always a real INSERT) because Spring
        // Data's save() would merge duplicates into a silent UPDATE.
        try {
            slotOccupancyRepository.insertFresh(new SlotOccupancy(slotKey, null, LocalDateTime.now()));
        } catch (DataIntegrityViolationException e) {
            throw new ConflictException("Sorry, this slot was just booked by someone else. Please pick another time.");
        }

        Booking booking;
        try {
            booking = Booking.builder()
                    .user(user)
                    .service(service)
                    .bookingDate(date)
                    .startTime(start)
                    .endTime(end)
                    .status(BookingStatus.CONFIRMED)
                    .build();
            booking = bookingRepository.save(booking);
        } catch (DataIntegrityViolationException e) {
            throw new ConflictException("Sorry, this slot was just booked by someone else. Please pick another time.");
        }

        SlotOccupancy occupancy = slotOccupancyRepository.findById(slotKey).orElse(null);
        if (occupancy != null && occupancy.getBookingId() == null) {
            occupancy.setBookingId(booking.getId());
            slotOccupancyRepository.save(occupancy);
        }

        String range = start.format(DISPLAY_TIME) + " - " + end.format(DISPLAY_TIME);
        notificationService.createNotification(user, null,
                "Booking confirmed: " + service.getServiceName() + " on " + date.format(DATE_FMT) + ", " + range + ".");

        try {
            adminNotificationService.notifyNewBooking(toAdminResponse(booking));
        } catch (Exception ignored) {}

        return toResponse(booking);
    }

    // ------------------------------------------------------------------
    // Listing
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<BookingResponse> getUpcoming(Long userId) {
        return bookingRepository
                .findByUserIdAndStatusAndBookingDateGreaterThanEqualOrderByBookingDateAscStartTimeAsc(
                        userId, BookingStatus.CONFIRMED, LocalDate.now())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getPast(Long userId) {
        LocalDate today = LocalDate.now();
        List<BookingResponse> result = new ArrayList<>();
        bookingRepository
                .findByUserIdAndStatusAndBookingDateLessThanOrderByBookingDateDescStartTimeDesc(
                        userId, BookingStatus.CONFIRMED, today)
                .forEach(b -> result.add(toResponse(b)));
        bookingRepository
                .findByUserIdAndStatusOrderByBookingDateDescStartTimeDesc(userId, BookingStatus.CANCELLED)
                .forEach(b -> result.add(toResponse(b)));
        result.sort((a, b2) -> {
            int byDate = b2.getDate().compareTo(a.getDate());
            return byDate != 0 ? byDate : b2.getStartTime().compareTo(a.getStartTime());
        });
        return result;
    }

    // ------------------------------------------------------------------
    // Cancel
    // ------------------------------------------------------------------

    @Transactional
    public BookingResponse cancel(Long bookingId, Long userId) {
        Booking booking = ownedBooking(bookingId, userId);

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("This booking is not active");
        }
        if (booking.getBookingDate().atTime(booking.getStartTime()).isBefore(LocalDateTime.now())) {
            throw new BadRequestException("This booking has already started and can no longer be cancelled");
        }

        slotOccupancyRepository.deleteByKey(new SlotOccupancyId(
                booking.getService().getId(), booking.getBookingDate(), booking.getStartTime()));
        booking.setStatus(BookingStatus.CANCELLED);
        booking = bookingRepository.save(booking);

        notificationService.createNotification(booking.getUser(), null,
                "Booking cancelled: " + booking.getService().getServiceName() + " on "
                        + booking.getBookingDate().format(DATE_FMT) + ", "
                        + booking.getStartTime().format(DISPLAY_TIME) + " - "
                        + booking.getEndTime().format(DISPLAY_TIME) + ".");

        try {
            adminNotificationService.notifyBookingCancelled(toAdminResponse(booking));
        } catch (Exception ignored) {}

        return toResponse(booking);
    }

    // ------------------------------------------------------------------
    // Reschedule
    // ------------------------------------------------------------------

    @Transactional
    public BookingResponse reschedule(Long bookingId, Long userId, RescheduleRequest request) {
        Booking booking = ownedBooking(bookingId, userId);

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("This booking is not active");
        }
        if (booking.getBookingDate().atTime(booking.getStartTime()).isBefore(LocalDateTime.now())) {
            throw new BadRequestException("This booking has already started and can no longer be rescheduled");
        }

        String serviceName = booking.getService().getServiceName();
        Service service = booking.getService();
        LocalDate newDate = parseDate(request.getDate());
        LocalTime newStart = parseStartTime(request.getStartTime());
        LocalTime newEnd = validateSlot(service, newDate, newStart);

        SlotOccupancyId oldKey = new SlotOccupancyId(service.getId(), booking.getBookingDate(), booking.getStartTime());
        SlotOccupancyId newKey = new SlotOccupancyId(service.getId(), newDate, newStart);

        if (newKey.equals(oldKey)) {
            return toResponse(booking); // nothing changed
        }

        // Claim the new slot first so a failed claim leaves the current booking intact.
        try {
            slotOccupancyRepository.insertFresh(new SlotOccupancy(newKey, booking.getId(), LocalDateTime.now()));
        } catch (DataIntegrityViolationException e) {
            throw new ConflictException("Sorry, that slot was just booked by someone else. Please pick another time.");
        }

        slotOccupancyRepository.deleteByKey(oldKey);
        slotOccupancyRepository.flush();

        booking.setBookingDate(newDate);
        booking.setStartTime(newStart);
        booking.setEndTime(newEnd);
        booking = bookingRepository.save(booking);

        notificationService.createNotification(booking.getUser(), null,
                "Booking rescheduled: " + serviceName + " now on "
                        + newDate.format(DATE_FMT) + ", " + newStart.format(DISPLAY_TIME) + " - "
                        + newEnd.format(DISPLAY_TIME) + ".");

        try {
            adminNotificationService.notifyBookingRescheduled(toAdminResponse(booking));
        } catch (Exception ignored) {}

        return toResponse(booking);
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private Booking ownedBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!booking.getUser().getId().equals(userId)) {
            throw new BadRequestException("You are not authorized to manage this booking");
        }
        return booking;
    }

    private LocalDate parseDate(String value) {
        try {
            return LocalDate.parse(value, DATE_FMT);
        } catch (DateTimeParseException e) {
            throw new BadRequestException("Invalid date. Use the yyyy-MM-dd format.");
        }
    }

    private LocalTime parseStartTime(String value) {
        try {
            LocalDateTime parsed = LocalDateTime.parse(value, TIME_FMT);
            if (parsed.getMinute() != 0 || parsed.getSecond() != 0) {
                throw new BadRequestException("Slots start on the hour. Example: 09:00.");
            }
            return parsed.toLocalTime();
        } catch (DateTimeParseException e) {
            try {
                LocalTime t = LocalTime.parse(value);
                if (t.getMinute() != 0 || t.getSecond() != 0 || t.getNano() != 0) {
                    throw new BadRequestException("Slots start on the hour. Example: 09:00.");
                }
                return t;
            } catch (DateTimeParseException e2) {
                throw new BadRequestException("Invalid start time. Use the HH:mm format.");
            }
        }
    }

    private LocalTime validateSlot(Service service, LocalDate date, LocalTime start) {
        LocalDate today = LocalDate.now();
        LocalDate maxDate = today.plusDays(maxDaysAhead);

        if (date.isBefore(today)) {
            throw new BadRequestException("You cannot book a slot in the past");
        }
        if (date.isAfter(maxDate)) {
            throw new BadRequestException("Bookings open up to " + maxDaysAhead + " days ahead");
        }
        if (start.getHour() < openHour || start.getHour() >= closeHour) {
            throw new BadRequestException("Bookings run " + openHour + ":00 - " + closeHour + ":00");
        }
        if (date.atTime(start).isBefore(LocalDateTime.now())) {
            throw new BadRequestException("That time has already passed. Pick an upcoming slot.");
        }

        return start.getHour() + 1 == 24 ? LocalTime.of(23, 59, 59) : LocalTime.of(start.getHour() + 1, 0);
    }

    private BookingResponse toResponse(Booking booking) {
        boolean future = booking.getBookingDate().atTime(booking.getStartTime()).isAfter(LocalDateTime.now());
        boolean active = booking.getStatus() == BookingStatus.CONFIRMED;
        return BookingResponse.of(
                booking.getId(),
                booking.getService().getId(),
                booking.getService().getServiceName(),
                booking.getBookingDate(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getStatus(),
                booking.getCreatedAt(),
                active && future,
                active && future
        );
    }

    private com.smartqueue.dto.AdminBookingResponse toAdminResponse(Booking booking) {
        boolean future = booking.getBookingDate().atTime(booking.getStartTime()).isAfter(LocalDateTime.now());
        boolean active = booking.getStatus() == BookingStatus.CONFIRMED;
        return new com.smartqueue.dto.AdminBookingResponse(
                booking.getId(),
                booking.getUser().getId(),
                booking.getUser().getName(),
                booking.getUser().getEmail(),
                booking.getService().getId(),
                booking.getService().getServiceName(),
                booking.getBookingDate(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getStatus(),
                booking.getCreatedAt(),
                active && future,
                active && future
        );
    }
}

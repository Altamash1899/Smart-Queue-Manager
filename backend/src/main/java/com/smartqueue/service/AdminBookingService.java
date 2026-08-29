package com.smartqueue.service;

import com.smartqueue.dto.AdminBookingResponse;
import com.smartqueue.model.Booking;
import com.smartqueue.model.BookingStatus;
import com.smartqueue.repository.BookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class AdminBookingService {

    private final BookingRepository bookingRepository;

    public AdminBookingService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminBookingResponse> getAllBookings() {
        return bookingRepository.findAllWithUserAndService().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminBookingResponse> getBookingsByStatus(BookingStatus status) {
        return bookingRepository.findAllByStatusWithUserAndService(status).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminBookingResponse> getTodayBookings() {
        return bookingRepository.findAllByDateWithUserAndService(LocalDate.now()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminBookingResponse> getUpcomingBookings() {
        return bookingRepository.findAllUpcomingWithUserAndService(LocalDate.now()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminBookingResponse> getPastBookings() {
        return bookingRepository.findAllPastWithUserAndService(LocalDate.now()).stream()
                .map(this::toResponse)
                .toList();
    }

    private AdminBookingResponse toResponse(Booking booking) {
        LocalDateTime now = LocalDateTime.now();
        boolean future = booking.getBookingDate().atTime(booking.getStartTime()).isAfter(now);
        boolean active = booking.getStatus() == BookingStatus.CONFIRMED;

        return new AdminBookingResponse(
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

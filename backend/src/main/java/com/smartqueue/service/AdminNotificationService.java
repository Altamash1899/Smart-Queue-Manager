package com.smartqueue.service;

import com.smartqueue.dto.AdminBookingResponse;
import com.smartqueue.model.AdminNotification;
import com.smartqueue.repository.AdminNotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class AdminNotificationService {

    private final AdminNotificationRepository adminNotificationRepository;
    private final AdminSseService adminSseService;

    public AdminNotificationService(AdminNotificationRepository adminNotificationRepository,
                                     AdminSseService adminSseService) {
        this.adminNotificationRepository = adminNotificationRepository;
        this.adminSseService = adminSseService;
    }

    @Transactional
    public void notifyNewBooking(AdminBookingResponse booking) {
        String message = booking.getUserName() + " booked " + booking.getServiceName()
                + " on " + booking.getDate() + " at " + booking.getStartTime() + " – " + booking.getEndTime();

        AdminNotification notification = new AdminNotification(message, "BOOKING_CREATED", booking.getId());
        adminNotificationRepository.save(notification);

        adminSseService.broadcastBookingCreated(booking);
    }

    @Transactional
    public void notifyBookingCancelled(AdminBookingResponse booking) {
        String message = booking.getUserName() + " cancelled booking for " + booking.getServiceName()
                + " on " + booking.getDate();

        AdminNotification notification = new AdminNotification(message, "BOOKING_CANCELLED", booking.getId());
        adminNotificationRepository.save(notification);

        adminSseService.broadcastBookingCancelled(booking);
    }

    @Transactional
    public void notifyBookingRescheduled(AdminBookingResponse booking) {
        String message = booking.getUserName() + " rescheduled " + booking.getServiceName()
                + " to " + booking.getDate() + " at " + booking.getStartTime();

        AdminNotification notification = new AdminNotification(message, "BOOKING_RESCHEDULED", booking.getId());
        adminNotificationRepository.save(notification);

        adminSseService.broadcastBookingUpdated(booking);
    }

    @Transactional(readOnly = true)
    public List<AdminNotification> getAllNotifications() {
        return adminNotificationRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        return adminNotificationRepository.countByIsReadFalse();
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        adminNotificationRepository.findById(notificationId).ifPresent(n -> {
            n.setIsRead(true);
            adminNotificationRepository.save(n);
        });
    }

    @Transactional
    public int markAllAsRead() {
        List<AdminNotification> unread = adminNotificationRepository.findAllByIsReadFalseOrderByCreatedAtDesc();
        unread.forEach(n -> n.setIsRead(true));
        adminNotificationRepository.saveAll(unread);
        return unread.size();
    }
}

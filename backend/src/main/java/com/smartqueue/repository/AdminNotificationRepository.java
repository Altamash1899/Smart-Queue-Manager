package com.smartqueue.repository;

import com.smartqueue.model.AdminNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminNotificationRepository extends JpaRepository<AdminNotification, Long> {

    List<AdminNotification> findAllByOrderByCreatedAtDesc();

    long countByIsReadFalse();

    List<AdminNotification> findAllByIsReadFalseOrderByCreatedAtDesc();

    AdminNotification findFirstByBookingIdAndTypeOrderByCreatedAtDesc(Long bookingId, String type);
}

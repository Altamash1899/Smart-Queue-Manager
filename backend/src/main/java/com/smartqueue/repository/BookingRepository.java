package com.smartqueue.repository;

import com.smartqueue.model.Booking;
import com.smartqueue.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdAndStatusAndBookingDateGreaterThanEqualOrderByBookingDateAscStartTimeAsc(
            Long userId, BookingStatus status, LocalDate date);

    List<Booking> findByUserIdAndStatusAndBookingDateLessThanOrderByBookingDateDescStartTimeDesc(
            Long userId, BookingStatus status, LocalDate date);

    List<Booking> findByUserIdAndStatusOrderByBookingDateDescStartTimeDesc(Long userId, BookingStatus status);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.user LEFT JOIN FETCH b.service ORDER BY b.createdAt DESC")
    List<Booking> findAllWithUserAndService();

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.user LEFT JOIN FETCH b.service WHERE b.status = :status ORDER BY b.bookingDate DESC, b.startTime DESC")
    List<Booking> findAllByStatusWithUserAndService(@Param("status") BookingStatus status);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.user LEFT JOIN FETCH b.service WHERE b.bookingDate = :date ORDER BY b.startTime ASC")
    List<Booking> findAllByDateWithUserAndService(@Param("date") LocalDate date);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.user LEFT JOIN FETCH b.service WHERE b.bookingDate >= :date ORDER BY b.bookingDate ASC, b.startTime ASC")
    List<Booking> findAllUpcomingWithUserAndService(@Param("date") LocalDate date);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.user LEFT JOIN FETCH b.service WHERE b.bookingDate < :date ORDER BY b.bookingDate DESC, b.startTime DESC")
    List<Booking> findAllPastWithUserAndService(@Param("date") LocalDate date);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.user LEFT JOIN FETCH b.service WHERE b.bookingDate = :date AND b.status = :status ORDER BY b.startTime ASC")
    List<Booking> findAllByDateAndStatusWithUserAndService(@Param("date") LocalDate date, @Param("status") BookingStatus status);
}

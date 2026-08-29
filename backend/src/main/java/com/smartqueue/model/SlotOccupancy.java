package com.smartqueue.model;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * Tracks that a (service, date, start) slot is currently held by a confirmed
 * booking. One row exists per actively reserved slot; the row is removed when
 * the booking is cancelled or moved. The composite primary key makes double
 * bookings impossible at the database level.
 */
@Entity
@Table(name = "slot_occupancy")
public class SlotOccupancy {

    @EmbeddedId
    private SlotOccupancyId id;

    private Long bookingId;

    private LocalDateTime reservedAt;

    public SlotOccupancy() {
    }

    public SlotOccupancy(SlotOccupancyId id, Long bookingId, LocalDateTime reservedAt) {
        this.id = id;
        this.bookingId = bookingId;
        this.reservedAt = reservedAt;
    }

    public SlotOccupancyId getId() {
        return id;
    }

    public void setId(SlotOccupancyId id) {
        this.id = id;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public LocalDateTime getReservedAt() {
        return reservedAt;
    }

    public void setReservedAt(LocalDateTime reservedAt) {
        this.reservedAt = reservedAt;
    }
}

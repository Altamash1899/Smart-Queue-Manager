package com.smartqueue.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Objects;

/**
 * Primary key for a reserved slot. The composite key itself is the concurrency
 * guard: two transactions trying to claim the same (service, date, start) slot
 * cannot both insert, so the database rejects the loser with a constraint
 * violation regardless of application-level checks.
 */
@Embeddable
public class SlotOccupancyId implements Serializable {

    @NotNull
    @Column(name = "service_id")
    private Long serviceId;

    @NotNull
    @Column(name = "booking_date")
    private LocalDate bookingDate;

    @NotNull
    @Column(name = "start_time")
    private LocalTime startTime;

    public SlotOccupancyId() {
    }

    public SlotOccupancyId(Long serviceId, LocalDate bookingDate, LocalTime startTime) {
        this.serviceId = serviceId;
        this.bookingDate = bookingDate;
        this.startTime = startTime;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    public LocalDate getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDate bookingDate) {
        this.bookingDate = bookingDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof SlotOccupancyId)) return false;
        SlotOccupancyId that = (SlotOccupancyId) o;
        return Objects.equals(serviceId, that.serviceId)
                && Objects.equals(bookingDate, that.bookingDate)
                && Objects.equals(startTime, that.startTime);
    }

    @Override
    public int hashCode() {
        return Objects.hash(serviceId, bookingDate, startTime);
    }
}

package com.smartqueue.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.smartqueue.model.BookingStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class BookingResponse {

    @JsonProperty("id")
    private Long id;

    @JsonProperty("serviceId")
    private Long serviceId;

    @JsonProperty("serviceName")
    private String serviceName;

    @JsonProperty("date")
    private LocalDate date;

    @JsonProperty("startTime")
    @JsonFormat(pattern = "HH:mm")
    private LocalTime startTime;

    @JsonProperty("endTime")
    @JsonFormat(pattern = "HH:mm")
    private LocalTime endTime;

    @JsonProperty("status")
    private BookingStatus status;

    @JsonProperty("createdAt")
    private LocalDateTime createdAt;

    @JsonProperty("cancellable")
    private boolean cancellable; // confirmed and in the future, per server clock

    @JsonProperty("reschedulable")
    private boolean reschedulable;

    public static BookingResponse of(Long id, Long serviceId, String serviceName,
                                     LocalDate date, LocalTime startTime, LocalTime endTime,
                                     BookingStatus status, LocalDateTime createdAt,
                                     boolean cancellable, boolean reschedulable) {
        BookingResponse r = new BookingResponse();
        r.id = id;
        r.serviceId = serviceId;
        r.serviceName = serviceName;
        r.date = date;
        r.startTime = startTime;
        r.endTime = endTime;
        r.status = status;
        r.createdAt = createdAt;
        r.cancellable = cancellable;
        r.reschedulable = reschedulable;
        return r;
    }

    public Long getId() { return id; }
    public Long getServiceId() { return serviceId; }
    public String getServiceName() { return serviceName; }
    public LocalDate getDate() { return date; }
    public LocalTime getStartTime() { return startTime; }
    public LocalTime getEndTime() { return endTime; }
    public BookingStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public boolean isCancellable() { return cancellable; }
    public boolean isReschedulable() { return reschedulable; }
}

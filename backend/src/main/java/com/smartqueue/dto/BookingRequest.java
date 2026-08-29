package com.smartqueue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class BookingRequest {

    @NotNull
    @JsonProperty("serviceId")
    private Long serviceId;

    @NotNull
    @JsonProperty("date")
    @NotBlank
    private String date; // ISO yyyy-MM-dd

    @NotNull
    @JsonProperty("startTime")
    @NotBlank
    private String startTime; // ISO HH:mm

    public Long getServiceId() { return serviceId; }
    public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
}

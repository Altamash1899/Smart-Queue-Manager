package com.smartqueue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public class DayAvailabilityResponse {

    @JsonProperty("date")
    private String date; // ISO yyyy-MM-dd

    @JsonProperty("serviceName")
    private String serviceName;

    @JsonProperty("slots")
    private List<SlotInfo> slots;

    @JsonProperty("minDate")
    private String minDate; // earliest bookable date (today, server clock)

    @JsonProperty("maxDate")
    private String maxDate; // latest bookable date

    public DayAvailabilityResponse() {
    }

    public DayAvailabilityResponse(String date, String serviceName, List<SlotInfo> slots,
                                   String minDate, String maxDate) {
        this.date = date;
        this.serviceName = serviceName;
        this.slots = slots;
        this.minDate = minDate;
        this.maxDate = maxDate;
    }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    public List<SlotInfo> getSlots() { return slots; }
    public void setSlots(List<SlotInfo> slots) { this.slots = slots; }
    public String getMinDate() { return minDate; }
    public void setMinDate(String minDate) { this.minDate = minDate; }
    public String getMaxDate() { return maxDate; }
    public void setMaxDate(String maxDate) { this.maxDate = maxDate; }
}

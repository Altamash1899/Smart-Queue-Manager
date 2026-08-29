package com.smartqueue.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class SlotInfo {

    @JsonProperty("start")
    private String start; // HH:mm

    @JsonProperty("end")
    private String end;   // HH:mm

    @JsonProperty("booked")
    private boolean booked;

    @JsonProperty("available")
    private boolean available; // !booked && !past && within booking window

    public SlotInfo() {
    }

    public SlotInfo(String start, String end, boolean booked, boolean available) {
        this.start = start;
        this.end = end;
        this.booked = booked;
        this.available = available;
    }

    public String getStart() { return start; }
    public void setStart(String start) { this.start = start; }
    public String getEnd() { return end; }
    public void setEnd(String end) { this.end = end; }
    public boolean isBooked() { return booked; }
    public void setBooked(boolean booked) { this.booked = booked; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}

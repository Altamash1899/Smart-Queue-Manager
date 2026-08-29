package com.smartqueue.controller;

import com.smartqueue.dto.*;
import com.smartqueue.model.User;
import com.smartqueue.service.BookingService;
import com.smartqueue.util.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/availability")
    public ResponseEntity<DayAvailabilityResponse> getAvailability(
            @RequestParam Long serviceId,
            @RequestParam String date) {
        return ResponseEntity.ok(bookingService.getAvailability(serviceId, date));
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody BookingRequest request) {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(user.getId(), request));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<BookingResponse>> getUpcoming() {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.ok(bookingService.getUpcoming(user.getId()));
    }

    @GetMapping("/past")
    public ResponseEntity<List<BookingResponse>> getPast() {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.ok(bookingService.getPast(user.getId()));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancel(@PathVariable Long id) {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.ok(bookingService.cancel(id, user.getId()));
    }

    @PutMapping("/{id}/reschedule")
    public ResponseEntity<BookingResponse> reschedule(@PathVariable Long id,
                                                      @Valid @RequestBody RescheduleRequest request) {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.ok(bookingService.reschedule(id, user.getId(), request));
    }
}

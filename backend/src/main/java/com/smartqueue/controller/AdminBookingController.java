package com.smartqueue.controller;

import com.smartqueue.dto.AdminBookingResponse;
import com.smartqueue.model.BookingStatus;
import com.smartqueue.service.AdminBookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/bookings")
public class AdminBookingController {

    private final AdminBookingService adminBookingService;

    public AdminBookingController(AdminBookingService adminBookingService) {
        this.adminBookingService = adminBookingService;
    }

    @GetMapping
    public ResponseEntity<List<AdminBookingResponse>> getAllBookings(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String filter) {
        if (status != null && !status.isEmpty()) {
            return ResponseEntity.ok(adminBookingService.getBookingsByStatus(
                    BookingStatus.valueOf(status.toUpperCase())));
        }
        if ("today".equals(filter)) {
            return ResponseEntity.ok(adminBookingService.getTodayBookings());
        }
        if ("upcoming".equals(filter)) {
            return ResponseEntity.ok(adminBookingService.getUpcomingBookings());
        }
        if ("past".equals(filter)) {
            return ResponseEntity.ok(adminBookingService.getPastBookings());
        }
        return ResponseEntity.ok(adminBookingService.getAllBookings());
    }
}

package com.smartqueue.controller;

import com.smartqueue.service.AdminSseService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/admin/sse")
public class AdminSseController {

    private final AdminSseService adminSseService;

    public AdminSseController(AdminSseService adminSseService) {
        this.adminSseService = adminSseService;
    }

    @GetMapping(value = "/bookings", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamBookings() {
        return adminSseService.register();
    }
}

package com.smartqueue.controller;

import com.smartqueue.dto.AdminQueueResponse;
import com.smartqueue.dto.DailyReportResponse;
import com.smartqueue.dto.TokenResponse;
import com.smartqueue.service.TokenService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final TokenService tokenService;

    public AdminController(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @GetMapping("/queue")
    public ResponseEntity<AdminQueueResponse> getQueue(@RequestParam Long serviceId) {
        return ResponseEntity.ok(tokenService.getAdminQueue(serviceId));
    }

    @PostMapping("/queue/next")
    public ResponseEntity<TokenResponse> callNext(@RequestParam Long serviceId) {
        return ResponseEntity.ok(tokenService.callNext(serviceId));
    }

    @PutMapping("/tokens/{id}/complete")
    public ResponseEntity<TokenResponse> completeToken(@PathVariable Long id) {
        return ResponseEntity.ok(tokenService.completeToken(id));
    }

    @PutMapping("/tokens/{id}/cancel")
    public ResponseEntity<TokenResponse> cancelToken(@PathVariable Long id) {
        return ResponseEntity.ok(tokenService.cancelToken(id));
    }

    @GetMapping("/reports/today")
    public ResponseEntity<DailyReportResponse> getTodayReport() {
        return ResponseEntity.ok(tokenService.getTodayReport());
    }
}

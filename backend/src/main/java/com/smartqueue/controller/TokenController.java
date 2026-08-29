package com.smartqueue.controller;

import com.smartqueue.dto.*;
import com.smartqueue.model.User;
import com.smartqueue.service.TokenService;
import com.smartqueue.util.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tokens")
public class TokenController {

    private final TokenService tokenService;

    public TokenController(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @PostMapping
    public ResponseEntity<TokenResponse> createToken(@Valid @RequestBody CreateTokenRequest request) {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(tokenService.createToken(user.getId(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<TokenResponse> getMyToken() {
        User user = SecurityUtil.getCurrentUser();
        TokenResponse token = tokenService.getMyActiveToken(user.getId());
        if (token == null) {
            return ResponseEntity.ok(null);
        }
        return ResponseEntity.ok(token);
    }

    @GetMapping("/history")
    public ResponseEntity<List<TokenResponse>> getHistory() {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.ok(tokenService.getTokenHistory(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TokenResponse> getToken(@PathVariable Long id) {
        User user = SecurityUtil.getCurrentUser();
        boolean isAdmin = user.getRole().name().equals("ADMIN");
        return ResponseEntity.ok(tokenService.getTokenById(id, user.getId(), isAdmin));
    }

    @GetMapping("/status")
    public ResponseEntity<QueueStatusResponse> getQueueStatus(@RequestParam Long serviceId) {
        return ResponseEntity.ok(tokenService.getQueueStatus(serviceId));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<TokenResponse> cancelMyToken(@PathVariable Long id) {
        User user = SecurityUtil.getCurrentUser();
        return ResponseEntity.ok(tokenService.cancelOwnToken(id, user.getId()));
    }
}

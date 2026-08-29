package com.smartqueue.controller;

import com.smartqueue.dto.ServiceRequest;
import com.smartqueue.dto.ServiceResponse;
import com.smartqueue.model.User;
import com.smartqueue.service.ServiceManagementService;
import com.smartqueue.util.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final ServiceManagementService serviceManagementService;

    public ServiceController(ServiceManagementService serviceManagementService) {
        this.serviceManagementService = serviceManagementService;
    }

    @GetMapping
    public ResponseEntity<List<ServiceResponse>> getServices(
            @RequestParam(defaultValue = "false") boolean includeInactive) {
        User user = null;
        try {
            user = SecurityUtil.getCurrentUser();
        } catch (Exception ignored) {
        }

        if (includeInactive && user != null && user.getRole().name().equals("ADMIN")) {
            return ResponseEntity.ok(serviceManagementService.getAllServices());
        }
        return ResponseEntity.ok(serviceManagementService.getActiveServices());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ServiceResponse> createService(@Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serviceManagementService.createService(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ServiceResponse> updateService(@PathVariable Long id, @Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(serviceManagementService.updateService(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        serviceManagementService.deleteService(id);
        return ResponseEntity.noContent().build();
    }
}

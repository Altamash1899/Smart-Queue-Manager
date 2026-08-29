package com.smartqueue.dto;

import jakarta.validation.constraints.NotNull;

public class CreateTokenRequest {

    @NotNull(message = "Service ID is required")
    private Long serviceId;

    public CreateTokenRequest() {
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }
}

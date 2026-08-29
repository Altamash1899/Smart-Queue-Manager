package com.smartqueue.dto;

import com.smartqueue.model.TokenStatus;

import java.time.LocalDateTime;

public class TokenResponse {

    private Long id;
    private String tokenNumber;
    private Long serviceId;
    private String serviceName;
    private TokenStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime calledAt;
    private LocalDateTime completedAt;
    private Integer peopleAhead;
    private Integer estimatedWaitMinutes;
    private String currentlyServing;

    public TokenResponse() {
    }

    public TokenResponse(Long id, String tokenNumber, Long serviceId, String serviceName, TokenStatus status,
                         LocalDateTime createdAt, LocalDateTime calledAt, LocalDateTime completedAt,
                         Integer peopleAhead, Integer estimatedWaitMinutes, String currentlyServing) {
        this.id = id;
        this.tokenNumber = tokenNumber;
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.status = status;
        this.createdAt = createdAt;
        this.calledAt = calledAt;
        this.completedAt = completedAt;
        this.peopleAhead = peopleAhead;
        this.estimatedWaitMinutes = estimatedWaitMinutes;
        this.currentlyServing = currentlyServing;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String tokenNumber;
        private Long serviceId;
        private String serviceName;
        private TokenStatus status;
        private LocalDateTime createdAt;
        private LocalDateTime calledAt;
        private LocalDateTime completedAt;
        private Integer peopleAhead;
        private Integer estimatedWaitMinutes;
        private String currentlyServing;

        public Builder id(Long id) {
            this.id = id;
            return this;
        }

        public Builder tokenNumber(String tokenNumber) {
            this.tokenNumber = tokenNumber;
            return this;
        }

        public Builder serviceId(Long serviceId) {
            this.serviceId = serviceId;
            return this;
        }

        public Builder serviceName(String serviceName) {
            this.serviceName = serviceName;
            return this;
        }

        public Builder status(TokenStatus status) {
            this.status = status;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Builder calledAt(LocalDateTime calledAt) {
            this.calledAt = calledAt;
            return this;
        }

        public Builder completedAt(LocalDateTime completedAt) {
            this.completedAt = completedAt;
            return this;
        }

        public Builder peopleAhead(Integer peopleAhead) {
            this.peopleAhead = peopleAhead;
            return this;
        }

        public Builder estimatedWaitMinutes(Integer estimatedWaitMinutes) {
            this.estimatedWaitMinutes = estimatedWaitMinutes;
            return this;
        }

        public Builder currentlyServing(String currentlyServing) {
            this.currentlyServing = currentlyServing;
            return this;
        }

        public TokenResponse build() {
            return new TokenResponse(id, tokenNumber, serviceId, serviceName, status,
                    createdAt, calledAt, completedAt, peopleAhead, estimatedWaitMinutes, currentlyServing);
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTokenNumber() {
        return tokenNumber;
    }

    public void setTokenNumber(String tokenNumber) {
        this.tokenNumber = tokenNumber;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    public String getServiceName() {
        return serviceName;
    }

    public void setServiceName(String serviceName) {
        this.serviceName = serviceName;
    }

    public TokenStatus getStatus() {
        return status;
    }

    public void setStatus(TokenStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCalledAt() {
        return calledAt;
    }

    public void setCalledAt(LocalDateTime calledAt) {
        this.calledAt = calledAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public Integer getPeopleAhead() {
        return peopleAhead;
    }

    public void setPeopleAhead(Integer peopleAhead) {
        this.peopleAhead = peopleAhead;
    }

    public Integer getEstimatedWaitMinutes() {
        return estimatedWaitMinutes;
    }

    public void setEstimatedWaitMinutes(Integer estimatedWaitMinutes) {
        this.estimatedWaitMinutes = estimatedWaitMinutes;
    }

    public String getCurrentlyServing() {
        return currentlyServing;
    }

    public void setCurrentlyServing(String currentlyServing) {
        this.currentlyServing = currentlyServing;
    }
}

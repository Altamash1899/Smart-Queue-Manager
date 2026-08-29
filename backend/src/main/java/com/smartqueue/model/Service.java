package com.smartqueue.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "services")
public class Service {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "service_name", nullable = false, length = 100)
    private String serviceName;

    @Column(length = 255)
    private String description;

    @Column(name = "token_prefix", nullable = false, length = 5)
    private String tokenPrefix;

    @Column(nullable = false)
    private Boolean active;

    @Column(name = "avg_service_minutes", nullable = false)
    private Integer avgServiceMinutes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public Service() {
    }

    public Service(Long id, String serviceName, String description, String tokenPrefix,
                   Boolean active, Integer avgServiceMinutes, LocalDateTime createdAt) {
        this.id = id;
        this.serviceName = serviceName;
        this.description = description;
        this.tokenPrefix = tokenPrefix;
        this.active = active;
        this.avgServiceMinutes = avgServiceMinutes;
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (active == null) {
            active = true;
        }
        if (avgServiceMinutes == null) {
            avgServiceMinutes = 5;
        }
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String serviceName;
        private String description;
        private String tokenPrefix;
        private Boolean active;
        private Integer avgServiceMinutes;
        private LocalDateTime createdAt;

        public Builder id(Long id) {
            this.id = id;
            return this;
        }

        public Builder serviceName(String serviceName) {
            this.serviceName = serviceName;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder tokenPrefix(String tokenPrefix) {
            this.tokenPrefix = tokenPrefix;
            return this;
        }

        public Builder active(Boolean active) {
            this.active = active;
            return this;
        }

        public Builder avgServiceMinutes(Integer avgServiceMinutes) {
            this.avgServiceMinutes = avgServiceMinutes;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Service build() {
            return new Service(id, serviceName, description, tokenPrefix, active, avgServiceMinutes, createdAt);
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getServiceName() {
        return serviceName;
    }

    public void setServiceName(String serviceName) {
        this.serviceName = serviceName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getTokenPrefix() {
        return tokenPrefix;
    }

    public void setTokenPrefix(String tokenPrefix) {
        this.tokenPrefix = tokenPrefix;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Integer getAvgServiceMinutes() {
        return avgServiceMinutes;
    }

    public void setAvgServiceMinutes(Integer avgServiceMinutes) {
        this.avgServiceMinutes = avgServiceMinutes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

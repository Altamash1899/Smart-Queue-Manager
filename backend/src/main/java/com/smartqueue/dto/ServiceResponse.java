package com.smartqueue.dto;

public class ServiceResponse {

    private Long id;
    private String serviceName;
    private String description;
    private String tokenPrefix;
    private Boolean active;
    private Integer avgServiceMinutes;

    public ServiceResponse() {
    }

    public ServiceResponse(Long id, String serviceName, String description, String tokenPrefix,
                           Boolean active, Integer avgServiceMinutes) {
        this.id = id;
        this.serviceName = serviceName;
        this.description = description;
        this.tokenPrefix = tokenPrefix;
        this.active = active;
        this.avgServiceMinutes = avgServiceMinutes;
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

        public ServiceResponse build() {
            return new ServiceResponse(id, serviceName, description, tokenPrefix, active, avgServiceMinutes);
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
}

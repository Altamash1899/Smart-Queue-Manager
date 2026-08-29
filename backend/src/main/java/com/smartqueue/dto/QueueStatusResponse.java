package com.smartqueue.dto;

import java.util.List;

public class QueueStatusResponse {

    private Long serviceId;
    private String serviceName;
    private String currentlyServing;
    private List<String> nextTokens;
    private long waitingCount;
    private long completedCount;
    private Integer estimatedWaitMinutes;
    private String queueStatus;

    public QueueStatusResponse() {
    }

    public QueueStatusResponse(Long serviceId, String serviceName, String currentlyServing, List<String> nextTokens,
                               long waitingCount, long completedCount, Integer estimatedWaitMinutes, String queueStatus) {
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.currentlyServing = currentlyServing;
        this.nextTokens = nextTokens;
        this.waitingCount = waitingCount;
        this.completedCount = completedCount;
        this.estimatedWaitMinutes = estimatedWaitMinutes;
        this.queueStatus = queueStatus;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long serviceId;
        private String serviceName;
        private String currentlyServing;
        private List<String> nextTokens;
        private long waitingCount;
        private long completedCount;
        private Integer estimatedWaitMinutes;
        private String queueStatus;

        public Builder serviceId(Long serviceId) {
            this.serviceId = serviceId;
            return this;
        }

        public Builder serviceName(String serviceName) {
            this.serviceName = serviceName;
            return this;
        }

        public Builder currentlyServing(String currentlyServing) {
            this.currentlyServing = currentlyServing;
            return this;
        }

        public Builder nextTokens(List<String> nextTokens) {
            this.nextTokens = nextTokens;
            return this;
        }

        public Builder waitingCount(long waitingCount) {
            this.waitingCount = waitingCount;
            return this;
        }

        public Builder completedCount(long completedCount) {
            this.completedCount = completedCount;
            return this;
        }

        public Builder estimatedWaitMinutes(Integer estimatedWaitMinutes) {
            this.estimatedWaitMinutes = estimatedWaitMinutes;
            return this;
        }

        public Builder queueStatus(String queueStatus) {
            this.queueStatus = queueStatus;
            return this;
        }

        public QueueStatusResponse build() {
            return new QueueStatusResponse(serviceId, serviceName, currentlyServing, nextTokens,
                    waitingCount, completedCount, estimatedWaitMinutes, queueStatus);
        }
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

    public String getCurrentlyServing() {
        return currentlyServing;
    }

    public void setCurrentlyServing(String currentlyServing) {
        this.currentlyServing = currentlyServing;
    }

    public List<String> getNextTokens() {
        return nextTokens;
    }

    public void setNextTokens(List<String> nextTokens) {
        this.nextTokens = nextTokens;
    }

    public long getWaitingCount() {
        return waitingCount;
    }

    public void setWaitingCount(long waitingCount) {
        this.waitingCount = waitingCount;
    }

    public long getCompletedCount() {
        return completedCount;
    }

    public void setCompletedCount(long completedCount) {
        this.completedCount = completedCount;
    }

    public Integer getEstimatedWaitMinutes() {
        return estimatedWaitMinutes;
    }

    public void setEstimatedWaitMinutes(Integer estimatedWaitMinutes) {
        this.estimatedWaitMinutes = estimatedWaitMinutes;
    }

    public String getQueueStatus() {
        return queueStatus;
    }

    public void setQueueStatus(String queueStatus) {
        this.queueStatus = queueStatus;
    }
}

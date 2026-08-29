package com.smartqueue.dto;

import com.smartqueue.model.TokenStatus;

import java.util.List;

public class AdminQueueResponse {

    private String currentlyServing;
    private TokenStatus servingStatus;
    private Long servingTokenId;
    private List<TokenResponse> waitingTokens;
    private long totalWaiting;

    public AdminQueueResponse() {
    }

    public AdminQueueResponse(String currentlyServing, TokenStatus servingStatus, Long servingTokenId,
                              List<TokenResponse> waitingTokens, long totalWaiting) {
        this.currentlyServing = currentlyServing;
        this.servingStatus = servingStatus;
        this.servingTokenId = servingTokenId;
        this.waitingTokens = waitingTokens;
        this.totalWaiting = totalWaiting;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private String currentlyServing;
        private TokenStatus servingStatus;
        private Long servingTokenId;
        private List<TokenResponse> waitingTokens;
        private long totalWaiting;

        public Builder currentlyServing(String currentlyServing) {
            this.currentlyServing = currentlyServing;
            return this;
        }

        public Builder servingStatus(TokenStatus servingStatus) {
            this.servingStatus = servingStatus;
            return this;
        }

        public Builder servingTokenId(Long servingTokenId) {
            this.servingTokenId = servingTokenId;
            return this;
        }

        public Builder waitingTokens(List<TokenResponse> waitingTokens) {
            this.waitingTokens = waitingTokens;
            return this;
        }

        public Builder totalWaiting(long totalWaiting) {
            this.totalWaiting = totalWaiting;
            return this;
        }

        public AdminQueueResponse build() {
            return new AdminQueueResponse(currentlyServing, servingStatus, servingTokenId, waitingTokens, totalWaiting);
        }
    }

    public String getCurrentlyServing() {
        return currentlyServing;
    }

    public void setCurrentlyServing(String currentlyServing) {
        this.currentlyServing = currentlyServing;
    }

    public TokenStatus getServingStatus() {
        return servingStatus;
    }

    public void setServingStatus(TokenStatus servingStatus) {
        this.servingStatus = servingStatus;
    }

    public Long getServingTokenId() {
        return servingTokenId;
    }

    public void setServingTokenId(Long servingTokenId) {
        this.servingTokenId = servingTokenId;
    }

    public List<TokenResponse> getWaitingTokens() {
        return waitingTokens;
    }

    public void setWaitingTokens(List<TokenResponse> waitingTokens) {
        this.waitingTokens = waitingTokens;
    }

    public long getTotalWaiting() {
        return totalWaiting;
    }

    public void setTotalWaiting(long totalWaiting) {
        this.totalWaiting = totalWaiting;
    }
}

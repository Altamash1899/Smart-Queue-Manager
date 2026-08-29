package com.smartqueue.dto;

import java.util.List;

public class DailyReportResponse {

    private long totalTokensToday;
    private long customersServed;
    private long pendingTokens;
    private long cancelledTokens;
    private long completedTokens;
    private List<TokenResponse> todayTokens;

    public DailyReportResponse() {
    }

    public DailyReportResponse(long totalTokensToday, long customersServed, long pendingTokens,
                               long cancelledTokens, long completedTokens, List<TokenResponse> todayTokens) {
        this.totalTokensToday = totalTokensToday;
        this.customersServed = customersServed;
        this.pendingTokens = pendingTokens;
        this.cancelledTokens = cancelledTokens;
        this.completedTokens = completedTokens;
        this.todayTokens = todayTokens;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private long totalTokensToday;
        private long customersServed;
        private long pendingTokens;
        private long cancelledTokens;
        private long completedTokens;
        private List<TokenResponse> todayTokens;

        public Builder totalTokensToday(long totalTokensToday) {
            this.totalTokensToday = totalTokensToday;
            return this;
        }

        public Builder customersServed(long customersServed) {
            this.customersServed = customersServed;
            return this;
        }

        public Builder pendingTokens(long pendingTokens) {
            this.pendingTokens = pendingTokens;
            return this;
        }

        public Builder cancelledTokens(long cancelledTokens) {
            this.cancelledTokens = cancelledTokens;
            return this;
        }

        public Builder completedTokens(long completedTokens) {
            this.completedTokens = completedTokens;
            return this;
        }

        public Builder todayTokens(List<TokenResponse> todayTokens) {
            this.todayTokens = todayTokens;
            return this;
        }

        public DailyReportResponse build() {
            return new DailyReportResponse(totalTokensToday, customersServed, pendingTokens,
                    cancelledTokens, completedTokens, todayTokens);
        }
    }

    public long getTotalTokensToday() {
        return totalTokensToday;
    }

    public void setTotalTokensToday(long totalTokensToday) {
        this.totalTokensToday = totalTokensToday;
    }

    public long getCustomersServed() {
        return customersServed;
    }

    public void setCustomersServed(long customersServed) {
        this.customersServed = customersServed;
    }

    public long getPendingTokens() {
        return pendingTokens;
    }

    public void setPendingTokens(long pendingTokens) {
        this.pendingTokens = pendingTokens;
    }

    public long getCancelledTokens() {
        return cancelledTokens;
    }

    public void setCancelledTokens(long cancelledTokens) {
        this.cancelledTokens = cancelledTokens;
    }

    public long getCompletedTokens() {
        return completedTokens;
    }

    public void setCompletedTokens(long completedTokens) {
        this.completedTokens = completedTokens;
    }

    public List<TokenResponse> getTodayTokens() {
        return todayTokens;
    }

    public void setTodayTokens(List<TokenResponse> todayTokens) {
        this.todayTokens = todayTokens;
    }
}

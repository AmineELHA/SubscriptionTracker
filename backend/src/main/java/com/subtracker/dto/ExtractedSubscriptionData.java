package com.subtracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExtractedSubscriptionData {
    
    private List<ExtractedSubscription> subscriptions;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExtractedSubscription {
        private String name;
        private Double amount;
        private String currency;
        private String transactionDate;
        private String billingCycle; // MONTHLY, YEARLY, WEEKLY, QUARTERLY, DAILY
        private String merchantDescription;
        private Double confidence; // 0.0 to 1.0
    }
}

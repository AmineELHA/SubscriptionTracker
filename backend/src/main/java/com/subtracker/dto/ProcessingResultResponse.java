package com.subtracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessingResultResponse {
    
    private UUID statementId;
    private String status;
    private Integer totalFound;
    private Integer created;
    private Integer matched;
    private Integer failed;
    private List<SubscriptionResult> results;
    private String errorMessage;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubscriptionResult {
        private String extractedName;
        private Double amount;
        private String currency;
        private String billingCycle;
        private Double confidence;
        private String action; // "CREATED", "MATCHED", "FAILED"
        private UUID subscriptionId;
        private String matchedSubscriptionName;
        private String failureReason;
    }
}

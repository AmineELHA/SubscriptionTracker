package com.subtracker.dto;

import com.subtracker.model.BillingCycle;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSubscriptionRequest {

    private String name;

    private String description;

    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    private String currency;

    private BillingCycle billingCycle;

    private LocalDate nextBillingDate;

    private UUID categoryId;

    private String websiteUrl;

    private String logoUrl;

    private Integer reminderDays;
}

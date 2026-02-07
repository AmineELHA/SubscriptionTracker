package com.subtracker.repository;

import com.subtracker.model.PaymentHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PaymentHistoryRepository extends JpaRepository<PaymentHistory, UUID> {
    
    List<PaymentHistory> findBySubscriptionIdOrderByPaymentDateDesc(UUID subscriptionId);
    
    List<PaymentHistory> findBySubscriptionUserId(UUID userId);
}

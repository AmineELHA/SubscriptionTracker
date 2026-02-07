package com.subtracker.repository;

import com.subtracker.model.Subscription;
import com.subtracker.model.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {
    
    List<Subscription> findByUserId(UUID userId);
    
    List<Subscription> findByUserIdAndStatus(UUID userId, SubscriptionStatus status);
    
    List<Subscription> findByUserIdOrderByNextBillingDateAsc(UUID userId);
    
    @Query("SELECT s FROM Subscription s WHERE s.user.id = :userId AND s.nextBillingDate BETWEEN :startDate AND :endDate AND s.status = 'ACTIVE'")
    List<Subscription> findUpcomingSubscriptions(
        @Param("userId") UUID userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
    
    @Query("SELECT s FROM Subscription s WHERE s.status = 'ACTIVE' AND s.nextBillingDate = :date")
    List<Subscription> findSubscriptionsDueOnDate(@Param("date") LocalDate date);
}

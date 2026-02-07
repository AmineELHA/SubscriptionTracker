package com.subtracker.repository;

import com.subtracker.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    
    List<Notification> findByUserIdOrderByCreatedAtDesc(UUID userId);
    
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(UUID userId);
    
    List<Notification> findByScheduledForBeforeAndSentAtIsNull(LocalDateTime dateTime);
    
    long countByUserIdAndIsReadFalse(UUID userId);
}

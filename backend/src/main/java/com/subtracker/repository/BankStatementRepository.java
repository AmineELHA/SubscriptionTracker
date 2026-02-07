package com.subtracker.repository;

import com.subtracker.model.BankStatement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BankStatementRepository extends JpaRepository<BankStatement, UUID> {
    
    List<BankStatement> findByUserIdOrderByUploadedAtDesc(UUID userId);
    
    Optional<BankStatement> findByIdAndUserId(UUID id, UUID userId);
    
    List<BankStatement> findByProcessingStatus(BankStatement.ProcessingStatus status);
    
    long countByUserId(UUID userId);
}

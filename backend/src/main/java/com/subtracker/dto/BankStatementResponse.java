package com.subtracker.dto;

import com.subtracker.model.BankStatement;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BankStatementResponse {
    
    private UUID id;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private BankStatement.ProcessingStatus processingStatus;
    private String extractedData;
    private Integer subscriptionsFound;
    private Integer subscriptionsCreated;
    private Integer subscriptionsMatched;
    private String errorMessage;
    private LocalDateTime uploadedAt;
    private LocalDateTime processedAt;
}

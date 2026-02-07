package com.subtracker.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.subtracker.dto.BankStatementResponse;
import com.subtracker.dto.ExtractedSubscriptionData;
import com.subtracker.dto.ProcessingResultResponse;
import com.subtracker.model.BankStatement;
import com.subtracker.model.BillingCycle;
import com.subtracker.model.Subscription;
import com.subtracker.model.SubscriptionStatus;
import com.subtracker.model.User;
import com.subtracker.repository.BankStatementRepository;
import com.subtracker.repository.SubscriptionRepository;
import com.subtracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class BankStatementService {

    private final BankStatementRepository bankStatementRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public BankStatementResponse uploadStatement(MultipartFile file) throws Exception {
        User user = getCurrentUser();

        // Validate file
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !isValidFileType(contentType)) {
            throw new IllegalArgumentException("Invalid file type. Only PNG, JPG, and PDF are allowed");
        }

        if (file.getSize() > 10 * 1024 * 1024) { // 10MB
            throw new IllegalArgumentException("File size exceeds 10MB limit");
        }

        // Create bank statement entity
        BankStatement statement = BankStatement.builder()
                .user(user)
                .fileName(file.getOriginalFilename())
                .fileType(contentType)
                .fileSize(file.getSize())
                .fileData(file.getBytes())
                .processingStatus(BankStatement.ProcessingStatus.PENDING)
                .build();

        BankStatement saved = bankStatementRepository.save(statement);
        log.info("Bank statement uploaded: {} for user: {}", saved.getId(), user.getEmail());

        return mapToResponse(saved);
    }

    @Transactional
    public ProcessingResultResponse processStatement(UUID statementId) {
        User user = getCurrentUser();
        
        BankStatement statement = bankStatementRepository.findByIdAndUserId(statementId, user.getId())
                .orElseThrow(() -> new RuntimeException("Bank statement not found"));

        if (statement.getProcessingStatus() == BankStatement.ProcessingStatus.PROCESSING) {
            throw new RuntimeException("Statement is already being processed");
        }

        try {
            // Update status to PROCESSING
            statement.setProcessingStatus(BankStatement.ProcessingStatus.PROCESSING);
            bankStatementRepository.save(statement);

            // Extract subscriptions using AI
            log.info("Processing bank statement: {}", statementId);
            ExtractedSubscriptionData extractedData = geminiService.extractSubscriptionsFromImage(
                    statement.getFileData(),
                    statement.getFileType()
            );

            // Store extracted data as JSON
            String extractedJson = objectMapper.writeValueAsString(extractedData);
            statement.setExtractedData(extractedJson);
            statement.setSubscriptionsFound(extractedData.getSubscriptions().size());

            // Process each extracted subscription
            List<ProcessingResultResponse.SubscriptionResult> results = new ArrayList<>();
            int created = 0;
            int matched = 0;
            int failed = 0;

            for (ExtractedSubscriptionData.ExtractedSubscription extracted : extractedData.getSubscriptions()) {
                ProcessingResultResponse.SubscriptionResult result = processExtractedSubscription(extracted, user, statement);
                results.add(result);

                switch (result.getAction()) {
                    case "CREATED" -> created++;
                    case "MATCHED" -> matched++;
                    case "FAILED" -> failed++;
                }
            }

            // Update statement with results
            statement.setSubscriptionsCreated(created);
            statement.setSubscriptionsMatched(matched);
            statement.setProcessingStatus(BankStatement.ProcessingStatus.COMPLETED);
            statement.setProcessedAt(LocalDateTime.now());
            bankStatementRepository.save(statement);

            log.info("Bank statement processed: {} - Created: {}, Matched: {}, Failed: {}", 
                    statementId, created, matched, failed);

            return ProcessingResultResponse.builder()
                    .statementId(statementId)
                    .status("COMPLETED")
                    .totalFound(extractedData.getSubscriptions().size())
                    .created(created)
                    .matched(matched)
                    .failed(failed)
                    .results(results)
                    .build();

        } catch (Exception e) {
            log.error("Error processing bank statement: {}", statementId, e);
            statement.setProcessingStatus(BankStatement.ProcessingStatus.FAILED);
            statement.setErrorMessage(e.getMessage());
            statement.setProcessedAt(LocalDateTime.now());
            bankStatementRepository.save(statement);

            return ProcessingResultResponse.builder()
                    .statementId(statementId)
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .build();
        }
    }

    private ProcessingResultResponse.SubscriptionResult processExtractedSubscription(
            ExtractedSubscriptionData.ExtractedSubscription extracted,
            User user,
            BankStatement statement) {
        
        try {
            // Try to match with existing subscription
            List<Subscription> existingSubscriptions = subscriptionRepository.findByUserId(user.getId());
            Subscription matched = findBestMatch(extracted, existingSubscriptions);

            if (matched != null) {
                // Subscription already exists - just log it
                log.info("Matched extracted subscription '{}' with existing subscription '{}'", 
                        extracted.getName(), matched.getName());
                
                return ProcessingResultResponse.SubscriptionResult.builder()
                        .extractedName(extracted.getName())
                        .amount(extracted.getAmount())
                        .currency(extracted.getCurrency())
                        .billingCycle(extracted.getBillingCycle())
                        .confidence(extracted.getConfidence())
                        .action("MATCHED")
                        .subscriptionId(matched.getId())
                        .matchedSubscriptionName(matched.getName())
                        .build();
            } else {
                // Create new subscription
                Subscription newSubscription = createSubscriptionFromExtracted(extracted, user);
                
                return ProcessingResultResponse.SubscriptionResult.builder()
                        .extractedName(extracted.getName())
                        .amount(extracted.getAmount())
                        .currency(extracted.getCurrency())
                        .billingCycle(extracted.getBillingCycle())
                        .confidence(extracted.getConfidence())
                        .action("CREATED")
                        .subscriptionId(newSubscription.getId())
                        .build();
            }
        } catch (Exception e) {
            log.error("Error processing extracted subscription: {}", extracted.getName(), e);
            return ProcessingResultResponse.SubscriptionResult.builder()
                    .extractedName(extracted.getName())
                    .amount(extracted.getAmount())
                    .currency(extracted.getCurrency())
                    .billingCycle(extracted.getBillingCycle())
                    .confidence(extracted.getConfidence())
                    .action("FAILED")
                    .failureReason(e.getMessage())
                    .build();
        }
    }

    private Subscription findBestMatch(ExtractedSubscriptionData.ExtractedSubscription extracted, 
                                       List<Subscription> existingSubscriptions) {
        // Simple matching logic: exact name match (case-insensitive) or fuzzy match
        for (Subscription existing : existingSubscriptions) {
            String existingName = existing.getName().toLowerCase().trim();
            String extractedName = extracted.getName().toLowerCase().trim();
            
            // Exact match
            if (existingName.equals(extractedName)) {
                return existing;
            }
            
            // Fuzzy match - check if one contains the other
            if (existingName.contains(extractedName) || extractedName.contains(existingName)) {
                // Also check amount is similar (within 20%)
                BigDecimal extractedAmount = BigDecimal.valueOf(extracted.getAmount());
                BigDecimal priceDiff = existing.getAmount().subtract(extractedAmount).abs()
                        .divide(existing.getAmount(), 2, java.math.RoundingMode.HALF_UP);
                if (priceDiff.compareTo(BigDecimal.valueOf(0.2)) < 0) {
                    return existing;
                }
            }
        }
        return null;
    }

    private Subscription createSubscriptionFromExtracted(ExtractedSubscriptionData.ExtractedSubscription extracted, 
                                                         User user) {
        LocalDate startDate;
        try {
            startDate = LocalDate.parse(extracted.getTransactionDate());
        } catch (Exception e) {
            startDate = LocalDate.now();
        }

        Subscription subscription = Subscription.builder()
                .user(user)
                .name(extracted.getName())
                .amount(BigDecimal.valueOf(extracted.getAmount()))
                .currency(extracted.getCurrency())
                .billingCycle(BillingCycle.valueOf(extracted.getBillingCycle()))
                .startDate(startDate)
                .nextBillingDate(calculateNextBillingDate(startDate, extracted.getBillingCycle()))
                .status(SubscriptionStatus.ACTIVE)
                .reminderDays(3)
                .build();

        Subscription saved = subscriptionRepository.save(subscription);
        log.info("Created new subscription from bank statement: {}", saved.getName());
        return saved;
    }

    private LocalDate calculateNextBillingDate(LocalDate startDate, String billingCycle) {
        LocalDate today = LocalDate.now();
        LocalDate nextDate = startDate;

        while (nextDate.isBefore(today) || nextDate.isEqual(today)) {
            nextDate = switch (billingCycle) {
                case "DAILY" -> nextDate.plusDays(1);
                case "WEEKLY" -> nextDate.plusWeeks(1);
                case "MONTHLY" -> nextDate.plusMonths(1);
                case "QUARTERLY" -> nextDate.plusMonths(3);
                case "YEARLY" -> nextDate.plusYears(1);
                default -> nextDate.plusMonths(1);
            };
        }
        return nextDate;
    }

    @Transactional(readOnly = true)
    public List<BankStatementResponse> getAllStatements() {
        User user = getCurrentUser();
        return bankStatementRepository.findByUserIdOrderByUploadedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BankStatementResponse getStatementById(UUID id) {
        User user = getCurrentUser();
        BankStatement statement = bankStatementRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Bank statement not found"));
        return mapToResponse(statement);
    }

    @Transactional
    public void deleteStatement(UUID id) {
        User user = getCurrentUser();
        BankStatement statement = bankStatementRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Bank statement not found"));
        bankStatementRepository.delete(statement);
        log.info("Deleted bank statement: {}", id);
    }

    private boolean isValidFileType(String contentType) {
        return contentType.equals("image/png") ||
               contentType.equals("image/jpeg") ||
               contentType.equals("image/jpg") ||
               contentType.equals("application/pdf");
    }

    private BankStatementResponse mapToResponse(BankStatement statement) {
        return BankStatementResponse.builder()
                .id(statement.getId())
                .fileName(statement.getFileName())
                .fileType(statement.getFileType())
                .fileSize(statement.getFileSize())
                .processingStatus(statement.getProcessingStatus())
                .extractedData(statement.getExtractedData())
                .subscriptionsFound(statement.getSubscriptionsFound())
                .subscriptionsCreated(statement.getSubscriptionsCreated())
                .subscriptionsMatched(statement.getSubscriptionsMatched())
                .errorMessage(statement.getErrorMessage())
                .uploadedAt(statement.getUploadedAt())
                .processedAt(statement.getProcessedAt())
                .build();
    }
}

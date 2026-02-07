package com.subtracker.service;

import com.subtracker.dto.CreateSubscriptionRequest;
import com.subtracker.dto.SubscriptionResponse;
import com.subtracker.dto.UpdateSubscriptionRequest;
import com.subtracker.model.*;
import com.subtracker.repository.CategoryRepository;
import com.subtracker.repository.SubscriptionRepository;
import com.subtracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public SubscriptionResponse createSubscription(CreateSubscriptionRequest request) {
        User user = getCurrentUser();

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            
            // Verify category belongs to user
            if (!category.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Category does not belong to user");
            }
        }

        LocalDate nextBillingDate = calculateNextBillingDate(
                request.getStartDate(), 
                request.getBillingCycle()
        );

        Subscription subscription = Subscription.builder()
                .user(user)
                .category(category)
                .name(request.getName())
                .description(request.getDescription())
                .amount(request.getAmount())
                .currency(request.getCurrency())
                .billingCycle(request.getBillingCycle())
                .startDate(request.getStartDate())
                .nextBillingDate(nextBillingDate)
                .status(SubscriptionStatus.ACTIVE)
                .websiteUrl(request.getWebsiteUrl())
                .logoUrl(request.getLogoUrl())
                .reminderDays(request.getReminderDays())
                .build();

        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    public List<SubscriptionResponse> getUserSubscriptions() {
        User user = getCurrentUser();
        List<Subscription> subscriptions = subscriptionRepository.findByUserId(user.getId());
        return subscriptions.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<SubscriptionResponse> getUserActiveSubscriptions() {
        User user = getCurrentUser();
        List<Subscription> subscriptions = subscriptionRepository
                .findByUserIdAndStatus(user.getId(), SubscriptionStatus.ACTIVE);
        return subscriptions.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public SubscriptionResponse getSubscriptionById(UUID id) {
        User user = getCurrentUser();
        Subscription subscription = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        // Verify subscription belongs to user
        if (!subscription.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to subscription");
        }

        return mapToResponse(subscription);
    }

    @Transactional
    public SubscriptionResponse updateSubscription(UUID id, UpdateSubscriptionRequest request) {
        User user = getCurrentUser();
        Subscription subscription = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        // Verify subscription belongs to user
        if (!subscription.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to subscription");
        }

        if (request.getName() != null) {
            subscription.setName(request.getName());
        }
        if (request.getDescription() != null) {
            subscription.setDescription(request.getDescription());
        }
        if (request.getAmount() != null) {
            subscription.setAmount(request.getAmount());
        }
        if (request.getCurrency() != null) {
            subscription.setCurrency(request.getCurrency());
        }
        if (request.getBillingCycle() != null) {
            subscription.setBillingCycle(request.getBillingCycle());
            // Recalculate next billing date if billing cycle changes
            subscription.setNextBillingDate(
                calculateNextBillingDate(LocalDate.now(), request.getBillingCycle())
            );
        }
        if (request.getNextBillingDate() != null) {
            subscription.setNextBillingDate(request.getNextBillingDate());
        }
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            if (!category.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("Category does not belong to user");
            }
            subscription.setCategory(category);
        }
        if (request.getWebsiteUrl() != null) {
            subscription.setWebsiteUrl(request.getWebsiteUrl());
        }
        if (request.getLogoUrl() != null) {
            subscription.setLogoUrl(request.getLogoUrl());
        }
        if (request.getReminderDays() != null) {
            subscription.setReminderDays(request.getReminderDays());
        }

        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    @Transactional
    public void deleteSubscription(UUID id) {
        User user = getCurrentUser();
        Subscription subscription = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        // Verify subscription belongs to user
        if (!subscription.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to subscription");
        }

        subscriptionRepository.delete(subscription);
    }

    @Transactional
    public SubscriptionResponse pauseSubscription(UUID id) {
        User user = getCurrentUser();
        Subscription subscription = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        // Verify subscription belongs to user
        if (!subscription.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to subscription");
        }

        subscription.setStatus(SubscriptionStatus.PAUSED);
        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    @Transactional
    public SubscriptionResponse resumeSubscription(UUID id) {
        User user = getCurrentUser();
        Subscription subscription = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        // Verify subscription belongs to user
        if (!subscription.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to subscription");
        }

        subscription.setStatus(SubscriptionStatus.ACTIVE);
        // Recalculate next billing date from now
        subscription.setNextBillingDate(
            calculateNextBillingDate(LocalDate.now(), subscription.getBillingCycle())
        );
        subscription = subscriptionRepository.save(subscription);
        return mapToResponse(subscription);
    }

    public List<SubscriptionResponse> getUpcomingSubscriptions(int days) {
        User user = getCurrentUser();
        LocalDate today = LocalDate.now();
        LocalDate endDate = today.plusDays(days);
        
        List<Subscription> subscriptions = subscriptionRepository
                .findUpcomingSubscriptions(user.getId(), today, endDate);
        
        return subscriptions.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private LocalDate calculateNextBillingDate(LocalDate startDate, BillingCycle billingCycle) {
        LocalDate today = LocalDate.now();
        LocalDate nextDate = startDate;

        // If start date is in the past, calculate the next occurrence
        while (nextDate.isBefore(today) || nextDate.isEqual(today)) {
            nextDate = addBillingCycle(nextDate, billingCycle);
        }

        return nextDate;
    }

    private LocalDate addBillingCycle(LocalDate date, BillingCycle billingCycle) {
        return switch (billingCycle) {
            case DAILY -> date.plusDays(1);
            case WEEKLY -> date.plusWeeks(1);
            case MONTHLY -> date.plusMonths(1);
            case QUARTERLY -> date.plusMonths(3);
            case YEARLY -> date.plusYears(1);
        };
    }

    private SubscriptionResponse mapToResponse(Subscription subscription) {
        return SubscriptionResponse.builder()
                .id(subscription.getId())
                .name(subscription.getName())
                .description(subscription.getDescription())
                .amount(subscription.getAmount())
                .currency(subscription.getCurrency())
                .billingCycle(subscription.getBillingCycle())
                .startDate(subscription.getStartDate())
                .nextBillingDate(subscription.getNextBillingDate())
                .status(subscription.getStatus())
                .websiteUrl(subscription.getWebsiteUrl())
                .logoUrl(subscription.getLogoUrl())
                .reminderDays(subscription.getReminderDays())
                .categoryId(subscription.getCategory() != null ? subscription.getCategory().getId() : null)
                .categoryName(subscription.getCategory() != null ? subscription.getCategory().getName() : null)
                .createdAt(subscription.getCreatedAt())
                .updatedAt(subscription.getUpdatedAt())
                .build();
    }
}

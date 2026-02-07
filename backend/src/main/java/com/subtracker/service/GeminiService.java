package com.subtracker.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.subtracker.dto.ExtractedSubscriptionData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    @Value("${gemini.api.model}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ExtractedSubscriptionData extractSubscriptionsFromImage(byte[] imageData, String mimeType) {
        try {
            log.info("Calling Google Gemini API to extract subscriptions...");
            
            // Encode image to base64
            String base64Image = Base64.getEncoder().encodeToString(imageData);

            // Build request for Gemini API
            Map<String, Object> requestBody = buildRequestBody(base64Image, mimeType);
            
            // Set headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            // Build full URL with API key
            String fullUrl = apiUrl + "/" + model + ":generateContent?key=" + apiKey;

            // Call API
            ResponseEntity<String> response = restTemplate.exchange(
                fullUrl,
                HttpMethod.POST,
                request,
                String.class
            );

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return parseGeminiResponse(response.getBody());
            } else {
                log.error("Gemini API returned non-200 status: {}", response.getStatusCode());
                throw new RuntimeException("Failed to extract data from Gemini API");
            }

        } catch (Exception e) {
            log.error("Error calling Gemini API", e);
            throw new RuntimeException("Failed to process image with AI: " + e.getMessage(), e);
        }
    }

    private Map<String, Object> buildRequestBody(String base64Image, String mimeType) {
        Map<String, Object> body = new HashMap<>();

        // Build contents array
        List<Map<String, Object>> contents = new ArrayList<>();
        Map<String, Object> content = new HashMap<>();
        content.put("role", "user");

        // Build parts array with text and image
        List<Map<String, Object>> parts = new ArrayList<>();
        
        // Text part
        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", buildPrompt());
        parts.add(textPart);

        // Image part
        Map<String, Object> imagePart = new HashMap<>();
        Map<String, Object> inlineData = new HashMap<>();
        inlineData.put("mimeType", mimeType);
        inlineData.put("data", base64Image);
        imagePart.put("inlineData", inlineData);
        parts.add(imagePart);

        content.put("parts", parts);
        contents.add(content);
        body.put("contents", contents);

        // Generation config
        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("temperature", 0.4);
        generationConfig.put("topP", 0.95);
        generationConfig.put("topK", 40);
        generationConfig.put("maxOutputTokens", 2048);
        body.put("generationConfig", generationConfig);

        return body;
    }

    private String buildPrompt() {
        return """
            Analyze this bank statement image and extract all recurring subscription charges.
            Return ONLY a valid JSON object with the following structure (no markdown, no extra text):
            
            {
              "subscriptions": [
                {
                  "name": "Service name (e.g., Netflix, Spotify)",
                  "amount": 15.99,
                  "currency": "USD",
                  "transactionDate": "2026-02-01",
                  "billingCycle": "MONTHLY",
                  "merchantDescription": "Original merchant name from statement",
                  "confidence": 0.95
                }
              ]
            }
            
            Rules:
            - Only include transactions that appear to be subscriptions (recurring services, streaming, software, etc.)
            - billingCycle must be one of: DAILY, WEEKLY, MONTHLY, QUARTERLY, YEARLY
            - Infer billing cycle from merchant name or amount patterns if possible, default to MONTHLY
            - confidence is a number between 0.0 and 1.0 indicating certainty it's a subscription
            - If no subscriptions found, return {"subscriptions": []}
            - Return valid JSON only, no markdown formatting
            """;
    }

    private ExtractedSubscriptionData parseGeminiResponse(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            
            // Extract the content from Gemini response
            // Gemini structure: candidates[0].content.parts[0].text
            String content = root.path("candidates")
                .get(0)
                .path("content")
                .path("parts")
                .get(0)
                .path("text")
                .asText();

            log.info("Gemini Response content: {}", content);

            // Clean up content (remove markdown code blocks if present)
            content = content.trim();
            if (content.startsWith("```json")) {
                content = content.substring(7);
            }
            if (content.startsWith("```")) {
                content = content.substring(3);
            }
            if (content.endsWith("```")) {
                content = content.substring(0, content.length() - 3);
            }
            content = content.trim();

            // Parse the extracted JSON
            return objectMapper.readValue(content, ExtractedSubscriptionData.class);

        } catch (Exception e) {
            log.error("Error parsing Gemini response", e);
            throw new RuntimeException("Failed to parse Gemini response: " + e.getMessage(), e);
        }
    }
}

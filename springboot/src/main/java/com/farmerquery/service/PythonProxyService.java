package com.farmerquery.service;

import com.farmerquery.dto.ChatRequest;
import com.farmerquery.dto.ChatResponse;
import com.farmerquery.entity.ChatHistory;
import com.farmerquery.repository.ChatHistoryRepository;
import com.farmerquery.repository.FarmerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class PythonProxyService {

    private static final Logger log = LoggerFactory.getLogger(PythonProxyService.class);

    private final RestTemplate restTemplate;
    private final ChatHistoryRepository chatHistoryRepository;
    private final FarmerRepository farmerRepository;

    @Value("${python.api.url}")
    private String pythonApiUrl;

    public PythonProxyService(RestTemplate restTemplate,
                              ChatHistoryRepository chatHistoryRepository,
                              FarmerRepository farmerRepository) {
        this.restTemplate = restTemplate;
        this.chatHistoryRepository = chatHistoryRepository;
        this.farmerRepository = farmerRepository;
    }

    public ChatResponse chat(ChatRequest request, String accountIdentifier) {
        log.info("Forwarding chat to Python backend: {}", request.getPrompt());

        Map<String, Object> payload = new HashMap<>();
        payload.put("prompt", request.getPrompt());
        payload.put("response_language", request.getResponseLanguage());
        payload.put("chat_history", request.getChatHistory());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

        ResponseEntity<ChatResponse> pythonResponse = restTemplate.exchange(
                pythonApiUrl + "/api/chat", HttpMethod.POST, entity, ChatResponse.class
        );

        ChatResponse chatResponse = pythonResponse.getBody();

        if (chatResponse != null && accountIdentifier != null) {
            persistChatHistory(request, chatResponse, accountIdentifier);
        }

        return chatResponse;
    }

    @SuppressWarnings("rawtypes")
    public Map<?, ?> weather(Map<String, Object> request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
        ResponseEntity<Map> response = restTemplate.exchange(
                pythonApiUrl + "/api/weather", HttpMethod.POST, entity, Map.class
        );
        return response.getBody();
    }

    @SuppressWarnings("rawtypes")
    public Map<?, ?> prices(Map<String, Object> request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
        ResponseEntity<Map> response = restTemplate.exchange(
                pythonApiUrl + "/api/prices", HttpMethod.POST, entity, Map.class
        );
        return response.getBody();
    }

    private void persistChatHistory(ChatRequest request, ChatResponse response, String accountIdentifier) {
        try {
            Optional<com.farmerquery.entity.Farmer> farmerOpt = farmerRepository.findByEmailOrMobile(accountIdentifier, accountIdentifier);
            farmerOpt.ifPresent(farmer -> {
                ChatHistory history = new ChatHistory();
                history.setFarmer(farmer);
                history.setQuery(request.getPrompt());
                history.setResponse(response.getResponse() != null ? response.getResponse() : "");
                history.setLanguage(request.getResponseLanguage());
                chatHistoryRepository.save(history);
            });
        } catch (Exception e) {
            log.warn("Failed to persist chat history: {}", e.getMessage());
        }
    }
}

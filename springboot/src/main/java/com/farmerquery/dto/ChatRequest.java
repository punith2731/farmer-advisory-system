package com.farmerquery.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;

public class ChatRequest {

    @NotBlank(message = "Prompt is required")
    private String prompt;

    private String responseLanguage = "English";
    private List<Map<String, String>> chatHistory = List.of();

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }
    public String getResponseLanguage() { return responseLanguage; }
    public void setResponseLanguage(String responseLanguage) { this.responseLanguage = responseLanguage; }
    public List<Map<String, String>> getChatHistory() { return chatHistory; }
    public void setChatHistory(List<Map<String, String>> chatHistory) { this.chatHistory = chatHistory; }
}

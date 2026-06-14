package com.farmerquery.dto;

import java.util.List;

public class ChatResponse {
    private String response;
    private List<String> followUpQuestions;

    public String getResponse() { return response; }
    public void setResponse(String response) { this.response = response; }
    public List<String> getFollowUpQuestions() { return followUpQuestions; }
    public void setFollowUpQuestions(List<String> followUpQuestions) { this.followUpQuestions = followUpQuestions; }
}

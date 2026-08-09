package com.farmerquery.controller;

import com.farmerquery.dto.ChatRequest;
import com.farmerquery.dto.ChatResponse;
import com.farmerquery.entity.ChatHistory;
import com.farmerquery.repository.ChatHistoryRepository;
import com.farmerquery.repository.FarmerRepository;
import com.farmerquery.service.PythonProxyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final PythonProxyService pythonProxyService;
    private final ChatHistoryRepository chatHistoryRepository;
    private final FarmerRepository farmerRepository;

    public ChatController(PythonProxyService pythonProxyService,
                          ChatHistoryRepository chatHistoryRepository,
                          FarmerRepository farmerRepository) {
        this.pythonProxyService = pythonProxyService;
        this.chatHistoryRepository = chatHistoryRepository;
        this.farmerRepository = farmerRepository;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(
            @Valid @RequestBody ChatRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        String accountIdentifier = userDetails.getUsername();
        ChatResponse response = pythonProxyService.chat(request, accountIdentifier);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ChatHistory>> getChatHistory(@AuthenticationPrincipal UserDetails userDetails) {
        String accountIdentifier = userDetails.getUsername();
        return farmerRepository.findByEmailOrMobile(accountIdentifier, accountIdentifier)
                .map(farmer -> ResponseEntity.ok(
                        chatHistoryRepository.findTop20ByFarmerIdOrderByAskedAtDesc(farmer.getId())))
                .orElse(ResponseEntity.ok(List.of()));
    }
}

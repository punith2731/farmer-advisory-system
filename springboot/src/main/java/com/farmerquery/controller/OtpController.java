package com.farmerquery.controller;

import com.farmerquery.dto.AuthResponse;
import com.farmerquery.dto.OtpRequest;
import com.farmerquery.dto.OtpVerifyRequest;
import com.farmerquery.service.OtpService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/otp")
public class OtpController {

    private final OtpService otpService;

    public OtpController(OtpService otpService) {
        this.otpService = otpService;
    }

    /**
     * POST /api/auth/otp/send
     * Send OTP to mobile number
     */
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendOtp(@Valid @RequestBody OtpRequest request) {
        return ResponseEntity.ok(otpService.sendOtp(request.getMobile()));
    }

    /**
     * POST /api/auth/otp/verify
     * Verify OTP and get JWT token
     */
    @PostMapping("/verify")
    public ResponseEntity<AuthResponse> verifyOtp(@Valid @RequestBody OtpVerifyRequest request) {
        return ResponseEntity.ok(otpService.verifyOtp(request));
    }
}

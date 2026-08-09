package com.farmerquery.service;

import com.farmerquery.dto.AuthResponse;
import com.farmerquery.dto.OtpVerifyRequest;
import com.farmerquery.entity.Farmer;
import com.farmerquery.entity.OtpRecord;
import com.farmerquery.entity.User;
import com.farmerquery.repository.FarmerRepository;
import com.farmerquery.repository.OtpRepository;
import com.farmerquery.repository.UserRepository;
import com.farmerquery.security.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/** EmailJS-delivered one-time-password login. OTP records are stored as hashes. */
@Service
public class OtpService {
    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final int OTP_VALID_MINUTES = 10;
    private final SecureRandom random = new SecureRandom();
    private final EmailJsService emailJsService;
    private final OtpRepository otpRepository;
    private final FarmerRepository farmerRepository;
    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;

    public OtpService(EmailJsService emailJsService, OtpRepository otpRepository, FarmerRepository farmerRepository,
                      UserRepository userRepository, JwtUtils jwtUtils, UserDetailsService userDetailsService,
                      PasswordEncoder passwordEncoder) {
        this.emailJsService = emailJsService;
        this.otpRepository = otpRepository;
        this.farmerRepository = farmerRepository;
        this.userRepository = userRepository;
        this.jwtUtils = jwtUtils;
        this.userDetailsService = userDetailsService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Map<String, Object> sendOtp(String email) {
        String normalizedEmail = email.trim().toLowerCase();
        String code = String.format("%06d", random.nextInt(1_000_000));
        otpRepository.deleteAllByMobile(normalizedEmail);
        otpRepository.save(new OtpRecord(normalizedEmail, hash(normalizedEmail, code), LocalDateTime.now().plusMinutes(OTP_VALID_MINUTES)));
        emailJsService.sendVerificationCode(normalizedEmail, code, OTP_VALID_MINUTES);
        return Map.of("message", "Verification code sent successfully", "isNewUser", !userRepository.existsByUsername(normalizedEmail));
    }

    @Transactional
    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        OtpRecord record = otpRepository.findTopByMobileAndUsedFalseOrderByExpiresAtDesc(email)
                .orElseThrow(() -> new IllegalArgumentException("No verification code found. Please request a new code."));
        if (record.isExpired()) {
            throw new IllegalArgumentException("Verification code has expired. Please request a new one.");
        }
        if (record.getAttemptsLeft() <= 0) {
            throw new IllegalArgumentException("Too many incorrect attempts. Please request a new verification code.");
        }
        if (!MessageDigest.isEqual(record.getOtp().getBytes(StandardCharsets.UTF_8), hash(email, request.getOtp()).getBytes(StandardCharsets.UTF_8))) {
            record.setAttemptsLeft(record.getAttemptsLeft() - 1);
            otpRepository.save(record);
            throw new IllegalArgumentException("Invalid verification code. Please try again.");
        }
        record.setUsed(true);
        otpRepository.save(record);
        // Existing password/mobile accounts may already have this email as their
        // farmer profile identity. Reuse that user rather than creating a duplicate.
        return userRepository.findByUsername(email)
                .or(() -> userRepository.findByFarmerEmail(email))
                .map(this::responseFor)
                .orElseGet(() -> registerNewFarmer(request, email));
    }

    private AuthResponse registerNewFarmer(OtpVerifyRequest request, String email) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required to create your account.");
        }
        if (request.getMobile() == null || !request.getMobile().matches("^[6-9]\\d{9}$")) {
            throw new IllegalArgumentException("Enter a valid 10-digit mobile number.");
        }
        Farmer farmer = new Farmer();
        farmer.setName(request.getName().trim());
        farmer.setVillage(request.getVillage() == null ? "" : request.getVillage());
        farmer.setMobile(request.getMobile());
        farmer.setEmail(email);
        farmer.setPreferredLanguage(request.getPreferredLanguage() == null ? "English" : request.getPreferredLanguage());
        farmer = farmerRepository.save(farmer);
        User user = new User();
        user.setUsername(email);
        user.setPassword(passwordEncoder.encode(new SecureRandom().nextLong() + "email_otp_user"));
        user.setRole(User.Role.FARMER);
        user.setFarmer(farmer);
        userRepository.save(user);
        log.info("Auto-registered new farmer after email verification: {}", email);
        return responseFor(user, farmer);
    }

    private AuthResponse loginExistingFarmer(String email) {
        User user = userRepository.findByUsername(email).orElseThrow();
        return responseFor(user, user.getFarmer());
    }

    private AuthResponse responseFor(User user) {
        return responseFor(user, user.getFarmer());
    }

    private AuthResponse responseFor(User user, Farmer farmer) {
        UserDetails details = userDetailsService.loadUserByUsername(user.getUsername());
        return new AuthResponse(jwtUtils.generateToken(details), farmer.getId(), farmer.getName(), farmer.getMobile(), farmer.getPreferredLanguage(), user.getRole().name());
    }

    private String hash(String email, String code) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest((email + "::" + code).getBytes(StandardCharsets.UTF_8))); }
        catch (Exception exception) { throw new IllegalStateException("Could not secure verification code", exception); }
    }
}

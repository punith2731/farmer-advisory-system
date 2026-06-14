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

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final int OTP_VALID_MINUTES = 5;
    private final SecureRandom random = new SecureRandom();

    private final OtpRepository otpRepository;
    private final FarmerRepository farmerRepository;
    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;

    public OtpService(OtpRepository otpRepository,
                      FarmerRepository farmerRepository,
                      UserRepository userRepository,
                      JwtUtils jwtUtils,
                      UserDetailsService userDetailsService,
                      PasswordEncoder passwordEncoder) {
        this.otpRepository = otpRepository;
        this.farmerRepository = farmerRepository;
        this.userRepository = userRepository;
        this.jwtUtils = jwtUtils;
        this.userDetailsService = userDetailsService;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Generate a 6-digit OTP and "send" it.
     * In production, integrate an SMS gateway (Twilio, MSG91, etc.).
     * For now, the OTP is returned in the response (dev mode).
     */
    @Transactional
    public Map<String, Object> sendOtp(String mobile) {
        // Delete any existing OTPs for this mobile
        otpRepository.deleteAllByMobile(mobile);

        // Generate 6-digit OTP
        String otp = String.format("%06d", random.nextInt(1_000_000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_VALID_MINUTES);

        OtpRecord record = new OtpRecord(mobile, otp, expiresAt);
        otpRepository.save(record);

        // TODO: Integrate SMS gateway here
        // smsService.send(mobile, "Your KisanAI OTP is: " + otp);

        log.info("OTP for {} → {} (expires in {} min)", mobile, otp, OTP_VALID_MINUTES);

        boolean isNewUser = !userRepository.existsByUsername(mobile);

        return Map.of(
            "message", "OTP sent successfully",
            "otp", otp,           // ← Remove this in production!
            "expiresIn", OTP_VALID_MINUTES + " minutes",
            "isNewUser", isNewUser
        );
    }

    /**
     * Verify OTP and return a JWT.
     * If the farmer is new, auto-register them.
     */
    @Transactional
    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        OtpRecord record = otpRepository
                .findTopByMobileAndUsedFalseOrderByExpiresAtDesc(request.getMobile())
                .orElseThrow(() -> new IllegalArgumentException("No OTP found for this mobile. Please request a new one."));

        if (record.isExpired()) {
            throw new IllegalArgumentException("OTP has expired. Please request a new one.");
        }

        if (!record.getOtp().equals(request.getOtp())) {
            throw new IllegalArgumentException("Invalid OTP. Please try again.");
        }

        // Mark OTP as used
        record.setUsed(true);
        otpRepository.save(record);

        // Auto-register if new user
        if (!userRepository.existsByUsername(request.getMobile())) {
            return registerNewFarmer(request);
        }

        // Existing user — just return JWT
        return loginExistingFarmer(request.getMobile());
    }

    private AuthResponse registerNewFarmer(OtpVerifyRequest request) {
        Farmer farmer = new Farmer();
        farmer.setMobile(request.getMobile());
        farmer.setName(request.getName() != null ? request.getName() : "Farmer");
        farmer.setVillage(request.getVillage() != null ? request.getVillage() : "");
        farmer.setPreferredLanguage(request.getPreferredLanguage() != null
                ? request.getPreferredLanguage() : "English");
        farmer = farmerRepository.save(farmer);

        User user = new User();
        user.setUsername(request.getMobile());
        // OTP users don't have a password — set a random hash
        user.setPassword(passwordEncoder.encode(new SecureRandom().nextLong() + "otp_user"));
        user.setRole(User.Role.FARMER);
        user.setFarmer(farmer);
        userRepository.save(user);

        log.info("Auto-registered new farmer via OTP: {}", request.getMobile());

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getMobile());
        String token = jwtUtils.generateToken(userDetails);

        return new AuthResponse(token, farmer.getId(), farmer.getName(),
                farmer.getMobile(), farmer.getPreferredLanguage(), "FARMER");
    }

    private AuthResponse loginExistingFarmer(String mobile) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(mobile);
        String token = jwtUtils.generateToken(userDetails);

        User user = userRepository.findByUsername(mobile).orElseThrow();
        Farmer farmer = user.getFarmer();

        return new AuthResponse(token,
                farmer != null ? farmer.getId() : null,
                farmer != null ? farmer.getName() : mobile,
                mobile,
                farmer != null ? farmer.getPreferredLanguage() : "English",
                user.getRole().name());
    }
}

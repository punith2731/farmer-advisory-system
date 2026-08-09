package com.farmerquery.service;

import com.farmerquery.dto.AuthResponse;
import com.farmerquery.dto.LoginRequest;
import com.farmerquery.dto.RegisterRequest;
import com.farmerquery.entity.Farmer;
import com.farmerquery.entity.User;
import com.farmerquery.repository.FarmerRepository;
import com.farmerquery.repository.UserRepository;
import com.farmerquery.security.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final FarmerRepository farmerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthService(UserRepository userRepository,
                       FarmerRepository farmerRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtils jwtUtils,
                       AuthenticationManager authenticationManager,
                       UserDetailsService userDetailsService) {
        this.userRepository = userRepository;
        this.farmerRepository = farmerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getMobile())) {
            throw new IllegalArgumentException("Mobile number already registered");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && farmerRepository.findByEmail(request.getEmail().trim().toLowerCase()).isPresent()) {
            throw new IllegalArgumentException("Email address already registered");
        }

        Farmer farmer = new Farmer();
        farmer.setName(request.getName());
        farmer.setVillage(request.getVillage());
        farmer.setMobile(request.getMobile());
        farmer.setEmail(request.getEmail() == null ? null : request.getEmail().trim().toLowerCase());
        farmer.setState(request.getState());
        farmer.setDistrict(request.getDistrict());
        farmer.setPreferredLanguage(request.getPreferredLanguage() != null
                ? request.getPreferredLanguage() : "English");
        farmer = farmerRepository.save(farmer);

        User user = new User();
        user.setUsername(request.getMobile());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.FARMER);
        user.setFarmer(farmer);
        userRepository.save(user);

        log.info("Registered new farmer: {} ({})", request.getName(), request.getMobile());

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getMobile());
        String token = jwtUtils.generateToken(userDetails);

        return new AuthResponse(token, farmer.getId(), farmer.getName(),
                farmer.getMobile(), farmer.getPreferredLanguage(), "FARMER");
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtUtils.generateToken(userDetails);

        User user = userRepository.findByUsername(request.getUsername()).orElseThrow();
        Farmer farmer = user.getFarmer();

        String name = farmer != null ? farmer.getName() : request.getUsername();
        Long farmerId = farmer != null ? farmer.getId() : null;
        String lang = farmer != null ? farmer.getPreferredLanguage() : "English";

        return new AuthResponse(token, farmerId, name, request.getUsername(), lang, user.getRole().name());
    }
}

package com.farmerquery.controller;

import com.farmerquery.dto.FarmerProfileDto;
import com.farmerquery.entity.Farmer;
import com.farmerquery.repository.FarmerRepository;
import com.farmerquery.service.FarmerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/farmers")
public class FarmerController {

    private final FarmerService farmerService;
    private final FarmerRepository farmerRepository;

    public FarmerController(FarmerService farmerService, FarmerRepository farmerRepository) {
        this.farmerService = farmerService;
        this.farmerRepository = farmerRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<FarmerProfileDto> getMyProfile(@AuthenticationPrincipal UserDetails userDetails) {
        String accountIdentifier = userDetails.getUsername();
        return farmerRepository.findByEmailOrMobile(accountIdentifier, accountIdentifier)
                .map(f -> ResponseEntity.ok(farmerService.getProfile(f.getId())))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/me")
    public ResponseEntity<FarmerProfileDto> updateMyProfile(
            @RequestBody FarmerProfileDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        String accountIdentifier = userDetails.getUsername();
        return farmerRepository.findByEmailOrMobile(accountIdentifier, accountIdentifier)
                .map(f -> ResponseEntity.ok(farmerService.updateProfile(f.getId(), dto)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Farmer>> getAllFarmers() {
        return ResponseEntity.ok(farmerRepository.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FarmerProfileDto> getFarmerById(@PathVariable Long id) {
        return ResponseEntity.ok(farmerService.getProfile(id));
    }
}

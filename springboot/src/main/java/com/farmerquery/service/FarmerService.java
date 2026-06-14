package com.farmerquery.service;

import com.farmerquery.dto.FarmerProfileDto;
import com.farmerquery.entity.Farmer;
import com.farmerquery.repository.ChatHistoryRepository;
import com.farmerquery.repository.FarmerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FarmerService {

    private final FarmerRepository farmerRepository;
    private final ChatHistoryRepository chatHistoryRepository;

    public FarmerService(FarmerRepository farmerRepository, ChatHistoryRepository chatHistoryRepository) {
        this.farmerRepository = farmerRepository;
        this.chatHistoryRepository = chatHistoryRepository;
    }

    public FarmerProfileDto getProfile(Long farmerId) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new IllegalArgumentException("Farmer not found: " + farmerId));

        long totalQueries = chatHistoryRepository.countByFarmerId(farmerId);

        FarmerProfileDto dto = new FarmerProfileDto();
        dto.setId(farmer.getId());
        dto.setName(farmer.getName());
        dto.setVillage(farmer.getVillage());
        dto.setMobile(farmer.getMobile());
        dto.setEmail(farmer.getEmail());
        dto.setState(farmer.getState());
        dto.setDistrict(farmer.getDistrict());
        dto.setPreferredLanguage(farmer.getPreferredLanguage());
        dto.setRegisteredAt(farmer.getRegisteredAt());
        dto.setTotalQueries(totalQueries);
        return dto;
    }

    @Transactional
    public FarmerProfileDto updateProfile(Long farmerId, FarmerProfileDto dto) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new IllegalArgumentException("Farmer not found: " + farmerId));

        if (dto.getName() != null)              farmer.setName(dto.getName());
        if (dto.getVillage() != null)           farmer.setVillage(dto.getVillage());
        if (dto.getEmail() != null)             farmer.setEmail(dto.getEmail());
        if (dto.getState() != null)             farmer.setState(dto.getState());
        if (dto.getDistrict() != null)          farmer.setDistrict(dto.getDistrict());
        if (dto.getPreferredLanguage() != null) farmer.setPreferredLanguage(dto.getPreferredLanguage());

        farmerRepository.save(farmer);
        return getProfile(farmerId);
    }
}

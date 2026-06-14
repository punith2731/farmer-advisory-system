package com.farmerquery.repository;

import com.farmerquery.entity.ChatHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {
    List<ChatHistory> findByFarmerIdOrderByAskedAtDesc(Long farmerId);
    List<ChatHistory> findTop20ByFarmerIdOrderByAskedAtDesc(Long farmerId);
    long countByFarmerId(Long farmerId);
}

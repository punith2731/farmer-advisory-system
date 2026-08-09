package com.farmerquery.repository;

import com.farmerquery.entity.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface FarmerRepository extends JpaRepository<Farmer, Long> {
    Optional<Farmer> findByMobile(String mobile);
    Optional<Farmer> findByEmail(String email);
    Optional<Farmer> findByEmailOrMobile(String email, String mobile);
    boolean existsByMobile(String mobile);
}

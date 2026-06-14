package com.farmerquery.repository;

import com.farmerquery.entity.OtpRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<OtpRecord, Long> {

    Optional<OtpRecord> findTopByMobileAndUsedFalseOrderByExpiresAtDesc(String mobile);

    @Modifying
    @Transactional
    @Query("DELETE FROM OtpRecord o WHERE o.mobile = :mobile")
    void deleteAllByMobile(String mobile);
}

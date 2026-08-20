package com.foundit.repository;

import com.foundit.entity.Claim;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByClaimantId(Long claimantId);
    List<Claim> findByStatusIgnoreCase(String status);
    boolean existsByClaimantIdAndItemTypeIgnoreCaseAndItemId(Long claimantId, String itemType, Long itemId);
}

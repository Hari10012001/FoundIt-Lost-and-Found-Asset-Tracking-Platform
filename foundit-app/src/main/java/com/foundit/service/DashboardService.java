package com.foundit.service;

import com.foundit.repository.ClaimRepository;
import com.foundit.repository.FoundItemRepository;
import com.foundit.repository.LostItemRepository;
import com.foundit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final UserRepository userRepository;

    public Map<String, Object> userDashboard(Long userId) {
        return Map.of(
                "myLostItems", lostItemRepository.findByOwnerId(userId).size(),
                "myFoundItems", foundItemRepository.findByOwnerId(userId).size(),
                "myClaims", claimRepository.findByClaimantId(userId).size(),
                "resolved", claimRepository.findAll().stream().filter(c -> "RETURNED".equalsIgnoreCase(c.getStatus()) || "APPROVED".equalsIgnoreCase(c.getStatus())).count()
        );
    }

    public Map<String, Object> adminDashboard() {
        return Map.of(
                "totalLost", lostItemRepository.count(),
                "totalFound", foundItemRepository.count(),
                "pendingClaims", claimRepository.findByStatusIgnoreCase("PENDING").size(),
                "users", userRepository.count()
        );
    }
}

package com.foundit.service;

import com.foundit.dto.ClaimRequest;
import com.foundit.dto.ClaimResponse;
import com.foundit.dto.StatusUpdateRequest;
import com.foundit.entity.Claim;
import com.foundit.entity.User;
import com.foundit.repository.ClaimRepository;
import com.foundit.repository.UserRepository;
import com.foundit.repository.LostItemRepository;
import com.foundit.repository.FoundItemRepository;
import com.foundit.entity.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaimService {
    private final ClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;

    public List<Claim> allClaims() {
        return claimRepository.findAll();
    }

    public List<ClaimResponse> allClaimResponses() {
        return claimRepository.findAll().stream().map(this::toClaimResponse).toList();
    }

    public List<Claim> claimsForUser(Long userId) {
        return claimRepository.findByClaimantId(userId);
    }

    public List<ClaimResponse> claimResponsesForUser(Long userId) {
        return claimRepository.findByClaimantId(userId).stream().map(this::toClaimResponse).toList();
    }

    @Transactional
    public Claim create(Long userId, ClaimRequest request) {
        User user = userRepository.findById(userId).orElseThrow();
        String itemType = request.itemType().toUpperCase();
        if (!"LOST".equals(itemType) && !"FOUND".equals(itemType)) {
            throw new IllegalArgumentException("Invalid item type");
        }
        boolean itemExists = "LOST".equals(itemType)
                ? lostItemRepository.existsById(request.itemId())
                : foundItemRepository.existsById(request.itemId());
        if (!itemExists) {
            throw new IllegalArgumentException("Item not found");
        }
        if (claimRepository.existsByClaimantIdAndItemTypeIgnoreCaseAndItemId(userId, itemType, request.itemId())) {
            throw new IllegalArgumentException("A claim for this item already exists");
        }
        Claim claim = Claim.builder()
                .claimant(user)
                .itemType(itemType)
                .itemId(request.itemId())
                .claimantName(request.claimantName())
                .claimantEmail(request.claimantEmail())
                .proofText(request.proofText())
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        return claimRepository.save(claim);
    }

    @Transactional
    public Claim updateStatus(Long id, StatusUpdateRequest request) {
        String status = request.status().toUpperCase();
        if (!List.of("PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "RETURNED").contains(status)) {
            throw new IllegalArgumentException("Invalid claim status");
        }
        Claim claim = claimRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Claim not found"));
        claim.setStatus(status);
        claim.setAdminNote(request.note());
        claim.setUpdatedAt(LocalDateTime.now());
        return claimRepository.save(claim);
    }

    public Claim claimById(Long id) {
        return claimRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Claim not found"));
    }

    public ClaimResponse claimResponseById(Long id) {
        return toClaimResponse(claimById(id));
    }

    public ClaimResponse claimResponseByIdForUser(Long id, Long userId) {
        Claim claim = claimById(id);
        User user = userRepository.findById(userId).orElseThrow();
        if (!claim.getClaimant().getId().equals(userId) && user.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot view this claim");
        }
        return toClaimResponse(claim);
    }

    public ClaimResponse toClaimResponse(Claim claim) {
        return new ClaimResponse(
                claim.getId(),
                claim.getClaimant() == null ? null : claim.getClaimant().getId(),
                claim.getClaimantName(),
                claim.getClaimantEmail(),
                claim.getItemType(),
                claim.getItemId(),
                claim.getProofText(),
                claim.getStatus(),
                claim.getAdminNote(),
                claim.getCreatedAt() == null ? null : claim.getCreatedAt().toString(),
                claim.getUpdatedAt() == null ? null : claim.getUpdatedAt().toString()
        );
    }
}

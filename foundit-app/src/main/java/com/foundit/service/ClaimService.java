package com.foundit.service;

import com.foundit.dto.ClaimRequest;
import com.foundit.dto.ClaimResponse;
import com.foundit.dto.StatusUpdateRequest;
import com.foundit.entity.Claim;
import com.foundit.entity.User;
import com.foundit.repository.ClaimRepository;
import com.foundit.repository.UserRepository;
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
        Claim claim = Claim.builder()
                .claimant(user)
                .itemType(request.itemType().toUpperCase())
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
        Claim claim = claimRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Claim not found"));
        claim.setStatus(request.status().toUpperCase());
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

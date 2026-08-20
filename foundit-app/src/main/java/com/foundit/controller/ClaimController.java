package com.foundit.controller;

import com.foundit.dto.ClaimRequest;
import com.foundit.dto.ClaimResponse;
import com.foundit.dto.StatusUpdateRequest;
import com.foundit.service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ClaimController {
    private final ClaimService claimService;

    @GetMapping("/api/claims/{id}")
    public ClaimResponse claimById(@PathVariable Long id, @SessionAttribute("AUTH_USER_ID") Long userId) {
        return claimService.claimResponseByIdForUser(id, userId);
    }

    @PostMapping("/api/claims")
    public ClaimResponse create(@SessionAttribute("AUTH_USER_ID") Long userId, @Valid @RequestBody ClaimRequest request) {
        return claimService.toClaimResponse(claimService.create(userId, request));
    }

    @GetMapping("/api/claims")
    public List<ClaimResponse> claims(@SessionAttribute(value = "AUTH_USER_ID", required = false) Long userId) {
        if (userId == null) {
            return claimService.allClaimResponses();
        }
        return claimService.claimResponsesForUser(userId);
    }

    @GetMapping("/api/admin/claims")
    public List<ClaimResponse> adminClaims() {
        return claimService.allClaimResponses();
    }

    @PutMapping("/api/admin/claims/{id}/status")
    public ClaimResponse update(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return claimService.toClaimResponse(claimService.updateStatus(id, request));
    }
}

package com.foundit.dto;

public record ClaimResponse(
        Long id,
        Long claimantId,
        String claimantName,
        String claimantEmail,
        String itemType,
        Long itemId,
        String proofText,
        String status,
        String adminNote,
        String createdAt,
        String updatedAt
) {}

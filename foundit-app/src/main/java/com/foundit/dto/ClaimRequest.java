package com.foundit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ClaimRequest(
        @NotBlank String itemType,
        @NotNull Long itemId,
        @NotBlank String claimantName,
        @NotBlank String claimantEmail,
        @NotBlank String proofText
) {}

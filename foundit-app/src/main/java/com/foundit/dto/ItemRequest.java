package com.foundit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ItemRequest(
        @NotNull Long categoryId,
        @NotBlank String title,
        @NotBlank String description,
        @NotBlank String location,
        @NotBlank String date,
        String contactInfo,
        String holdingPlace,
        String imageUrl
) {}

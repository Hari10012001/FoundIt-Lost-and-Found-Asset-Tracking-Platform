package com.foundit.dto;

public record FoundItemResponse(
        Long id,
        Long ownerId,
        String ownerName,
        Long categoryId,
        String categoryName,
        String title,
        String description,
        String foundLocation,
        String foundDate,
        String status,
        String holdingPlace,
        String imageUrl
) {}

package com.foundit.dto;

public record LostItemResponse(
        Long id,
        Long ownerId,
        String ownerName,
        Long categoryId,
        String categoryName,
        String title,
        String description,
        String location,
        String lostDate,
        String status,
        String contactInfo,
        String imageUrl
) {}

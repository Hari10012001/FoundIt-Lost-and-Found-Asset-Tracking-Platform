package com.foundit.dto;

public record CategoryResponse(
        Long id,
        String name,
        String description,
        boolean active
) {}

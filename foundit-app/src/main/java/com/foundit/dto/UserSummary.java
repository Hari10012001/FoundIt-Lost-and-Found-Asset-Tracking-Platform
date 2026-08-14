package com.foundit.dto;

public record UserSummary(
        Long id,
        String fullName,
        String email,
        String role,
        String status
) {}

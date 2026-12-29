package com.craveops.dto;

public record AuthResponse(
        String token,
        UserResponse user
) {
}

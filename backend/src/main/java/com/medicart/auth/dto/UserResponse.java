package com.medicart.auth.dto;

import com.medicart.auth.entity.RoleName;
import com.medicart.auth.entity.UserStatus;

import java.util.UUID;

public record UserResponse(
        UUID id,
        String fullName,
        String email,
        RoleName role,
        UserStatus status,
        boolean mobileVerified,
        boolean mustChangePassword,
        boolean hasPassword
) {
}
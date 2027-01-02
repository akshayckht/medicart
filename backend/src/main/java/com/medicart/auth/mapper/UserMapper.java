package com.medicart.auth.mapper;

import com.medicart.auth.dto.SignUpRequest;
import com.medicart.auth.dto.UserResponse;
import com.medicart.auth.entity.AppUserEntity;
import com.medicart.auth.entity.Role;
import org.springframework.security.crypto.password.PasswordEncoder;

public final class UserMapper {

    private UserMapper() {
    }

    public static AppUserEntity toEntity(SignUpRequest request, Role role, PasswordEncoder passwordEncoder){
        AppUserEntity entity =
                new AppUserEntity(
                        request.fullName(),
                        request.email(),
                        request.mobile(),
                        passwordEncoder.encode(request.password()));
        entity.addRole(role);
        return entity;
    }

    public static UserResponse toResponse(AppUserEntity user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRoles().iterator().next().getName(),
                user.getStatus(),
                user.getMobileVerifiedAt() != null,
                user.getMustChangePassword(),
                user.getPasswordHash() != null);
    }
}
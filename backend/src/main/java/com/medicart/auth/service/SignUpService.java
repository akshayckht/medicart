package com.medicart.auth.service;

import com.medicart.auth.dto.SignUpOtpRequest;
import com.medicart.auth.dto.SignUpOtpResponse;
import com.medicart.auth.dto.SignUpRequest;
import com.medicart.auth.dto.SignUpResponse;
import com.medicart.auth.entity.AppUserEntity;
import com.medicart.auth.entity.Role;
import com.medicart.auth.entity.RoleName;
import com.medicart.auth.mapper.UserMapper;
import com.medicart.auth.repository.AppUserRepository;
import com.medicart.auth.repository.RoleRepository;
import com.medicart.common.exception.ApiException;
import com.medicart.common.exception.ErrorCode;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@RequiredArgsConstructor
@Service
public class SignUpService {

    private final AppUserRepository appUserRepository;
    private final OtpService otpService;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public SignUpOtpResponse sendOtp(SignUpOtpRequest request) {
        if (appUserRepository.findByEmailIgnoreCase(request.email()).isPresent()) {
            throw new ApiException(
                    ErrorCode.EMAIL_ALREADY_REGISTERED,
                    "An account with email already exist. Login instead");
        }
        if (appUserRepository.findByMobileAndMobileVerifiedAtIsNotNull(request.mobile()).isPresent()) {
            throw new ApiException(
                    ErrorCode.MOBILE_ALREADY_IN_USE,
                    "This mobile number is use by another account");
        }

        return otpService.sendSignUpOtp(request.mobile());
    }

    @Transactional
    public SignUpResponse signUp(SignUpRequest request) {
        otpService.verifySignUpOtp(request.mobile(), request.otp());

        Role customer = roleRepository.findRoleByName(RoleName.CUSTOMER).orElseThrow();
        AppUserEntity user = UserMapper.toEntity(request, customer, passwordEncoder);
        user.markMobileVerified(OffsetDateTime.now());
        AppUserEntity savedUser = appUserRepository.save(user);

        return new SignUpResponse(UserMapper.toResponse(savedUser));
    }
}

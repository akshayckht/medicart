package com.medicart.auth.service;

import com.medicart.auth.dto.SignUpOtpRequest;
import com.medicart.auth.dto.SignUpOtpResponse;
import com.medicart.auth.repository.AppUserRepository;
import com.medicart.common.exception.ApiException;
import com.medicart.common.exception.ErrorCode;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class SignUpService {

    private final AppUserRepository appUserRepository;
    private final OtpService otpService;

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
}

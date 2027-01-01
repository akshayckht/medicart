package com.medicart.auth.controller;

import com.medicart.auth.dto.SignUpOtpRequest;
import com.medicart.auth.dto.SignUpOtpResponse;
import com.medicart.auth.dto.SignUpRequest;
import com.medicart.auth.dto.SignUpResponse;
import com.medicart.auth.service.SignUpService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/auth/signup")
public class SignupController {

    private final SignUpService signUpService;

    @PostMapping("/otp")
    public ResponseEntity<SignUpOtpResponse> signUpOtp(
            @Valid @RequestBody SignUpOtpRequest request) {
        return ResponseEntity.ok(signUpService.sendOtp(request));
    }

    @PostMapping
    public ResponseEntity<SignUpResponse> signUp(@Valid @RequestBody SignUpRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body(signUpService.signUp(request));
    }
}

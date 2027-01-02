package com.medicart.auth.dto;


import java.time.Instant;

public record SignUpOtpResponse(
        Instant expiresAt,
        Instant resendAvailableAt,
        int attemptsAllowed
) {

}

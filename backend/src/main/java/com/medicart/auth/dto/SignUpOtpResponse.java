package com.medicart.auth.dto;


import java.time.Instant;

public record SignUpOtpResponse(
        Instant expiredAt,
        Instant resendAvailableAt,
        int attemptAllowed
) {

}

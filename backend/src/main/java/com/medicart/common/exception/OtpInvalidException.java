package com.medicart.common.exception;

import lombok.Getter;

@Getter
public class OtpInvalidException extends ApiException {

    private final int attemptsRemaining;

    public OtpInvalidException(int attemptsRemaining) {
        super(ErrorCode.OTP_INVALID,
                "The code is incorrect. Check it and try again");
        this.attemptsRemaining = attemptsRemaining;

    }
}

package com.medicart.common.exception;

import lombok.Getter;

@Getter
public class RateLimitedException extends ApiException{

    private final long retryAfterSeconds;

    public RateLimitedException(long retryAfterSeconds) {
        super(ErrorCode.RATE_LIMITED, "Please wait " + retryAfterSeconds + " seconds before trying again.");
        this.retryAfterSeconds = retryAfterSeconds;
    }
}

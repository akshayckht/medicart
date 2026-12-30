package com.medicart.common.exception;

import lombok.Getter;

public class ApiException extends RuntimeException {

    @Getter private final ErrorCode code;

    public ApiException(ErrorCode errorCode, String message) {
        super(message);
        this.code = errorCode;
    }
}

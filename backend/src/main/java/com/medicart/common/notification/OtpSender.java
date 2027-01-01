package com.medicart.common.notification;

public interface OtpSender {
    void sendOtp(String mobile, String conde);
}

package com.medicart.common.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class LogOtpSender implements OtpSender{
    @Override
    public void sendOtp(String mobile, String code) {
      log.info("OTP for {} is {}", mobile,code);
    }
}

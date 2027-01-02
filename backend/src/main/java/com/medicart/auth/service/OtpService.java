package com.medicart.auth.service;

import com.medicart.auth.dto.SignUpOtpResponse;
import com.medicart.common.exception.ApiException;
import com.medicart.common.exception.ErrorCode;
import com.medicart.common.exception.OtpInvalidException;
import com.medicart.common.exception.RateLimitedException;
import com.medicart.common.notification.OtpSender;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.List;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

@Service
public class OtpService {

    private static final Duration CODE_LIFETIME = Duration.ofSeconds(600);
    private static final Duration COOLDOWN = Duration.ofSeconds(30);
    private static final int MAX_PER_HOUR = 3;
    private static final int MAX_PER_DAY = 10;
    private static final int MAX_ATTEMPTS = 5;

    private static final RedisScript<Long> SEND_OTP =
            RedisScript.of(new ClassPathResource("redis/send_otp.lua"), Long.class);
    private static final RedisScript<Long> VERIFY_OTP =
            RedisScript.of(new ClassPathResource("redis/verify_otp.lua"), Long.class);

    private final SecureRandom random = new SecureRandom();
    private final String secret;
    private final StringRedisTemplate redisTemplate;
    private final OtpSender otpSender;

    public OtpService(
            @Value("${medicart.otp.secret}") String secret,
            StringRedisTemplate redisTemplate,
            OtpSender otpSender) {
        this.secret = secret;
        this.redisTemplate = redisTemplate;
        this.otpSender = otpSender;
    }

    public SignUpOtpResponse sendSignUpOtp(String mobile) {
        String code = String.format("%06d", random.nextInt(1_000_000));

        Long secondsToWait =
                redisTemplate.execute(
                        SEND_OTP,
                        List.of(
                                "otp:cooldown:" + mobile,
                                "otp:sends:hour:" + mobile,
                                "otp:sends:day:" + mobile,
                                "otp:REGISTRATION:" + mobile),
                        hash(mobile, code),
                        String.valueOf(CODE_LIFETIME.toSeconds()),
                        String.valueOf(COOLDOWN.toSeconds()),
                        String.valueOf(MAX_PER_HOUR),
                        String.valueOf(MAX_PER_DAY),
                        String.valueOf(MAX_ATTEMPTS));

        if (secondsToWait > 0) {
            throw new RateLimitedException(secondsToWait);
        }

        otpSender.sendOtp(mobile, code);

        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        return new SignUpOtpResponse(now.plus(CODE_LIFETIME), now.plus(COOLDOWN), MAX_ATTEMPTS);
    }

    public void verifySignUpOtp(String mobile, String code) {
        Long result = redisTemplate.execute(
                VERIFY_OTP,
                List.of("otp:REGISTRATION:" + mobile),
                hash(mobile, code),
                String.valueOf(MAX_ATTEMPTS));

        if (result == -1) {
            throw new ApiException(ErrorCode.OTP_EXPIRED, "This code has expired. Ask for a new one.");
        }
        if (result == -2) {
            throw new ApiException(ErrorCode.OTP_LOCKED, "Too many wrong tries. Ask for a new code.");
        }
        if (result > 0) {
            throw new OtpInvalidException(result.intValue());
        }
    }

    private String hash(String mobile, String code) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] result = mac.doFinal((mobile + ":" + code).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(result);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not hash the OTP", e);
        }
    }
}

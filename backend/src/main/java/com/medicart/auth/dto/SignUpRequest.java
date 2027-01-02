package com.medicart.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SignUpRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 100, message = "Full name must not exceed 100 characters")
        String fullName,

        @NotBlank(message = "Email address is required")
        @Email(message = "Please enter a valid email address")
        @Size(max = 254, message = "Email address must not exceed 254 characters")
        String email,

        @NotNull(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Please enter a valid mobile number")
        String mobile,

        @NotNull(message = "Password is required")
        @Pattern(regexp = "^(?=.*[A-Z])(?=.*[0-9]).{8,72}$",
                message = "Use 8 to 72 characters with at least one uppercase letter and one digit")
        String password,

        @NotNull(message = "OTP is required")
        @Pattern(regexp = "^[0-9]{6}$", message = "Enter the 6-digit code")
        String otp
) {
}
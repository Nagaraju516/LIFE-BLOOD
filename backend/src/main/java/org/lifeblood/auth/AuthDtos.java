package org.lifeblood.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Set;

public class AuthDtos {
    public record SignupRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Size(min = 7, max = 25) String phone,
            String email,
            @NotBlank @Size(min = 8, max = 100) String password,
            @NotBlank String roleCode,
            String languageCode,
            String appMode,
            String district,
            String city,
            String pinCode,
            String timezone,
            boolean consentGranted
    ) {}

    public record LoginRequest(
            @NotBlank String identifier,
            @NotBlank String password,
            String deviceLabel,
            String deviceFingerprint
    ) {}

    public record OtpRequest(
            @NotBlank String identifier,
            @NotBlank String channel,
            @NotBlank String purpose
    ) {}

    public record OtpVerifyRequest(
            @NotBlank String identifier,
            @NotBlank String purpose,
            @NotBlank String otp
    ) {}

    public record PasswordResetRequest(
            @NotBlank String identifier,
            @NotBlank String otp,
            @NotBlank @Size(min = 8, max = 100) String newPassword
    ) {}

    public record AuthResponse(
            String accessToken,
            String refreshToken,
            UserSummary user,
            UserPreference preferences
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String maskedPhone,
            String maskedEmail,
            boolean phoneVerified,
            boolean emailVerified,
            String district,
            String city,
            String timezone,
            Set<String> roles
    ) {}
}

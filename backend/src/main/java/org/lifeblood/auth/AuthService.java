package org.lifeblood.auth;

import org.lifeblood.audit.AuditService;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final Set<String> SELF_REGISTRATION_ROLES = Set.of(
            "DONOR", "SEEKER", "HOSPITAL", "BLOOD_BANK", "VOLUNTEER", "NGO"
    );
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final AuthRepositories.RoleRepository roleRepository;
    private final AuthRepositories.UserPreferenceRepository preferenceRepository;
    private final AuthRepositories.UserConsentRepository consentRepository;
    private final AuthRepositories.UserDeviceRepository deviceRepository;
    private final AuthRepositories.UserSessionRepository sessionRepository;
    private final AuthRepositories.OtpVerificationRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;
    private final int maxFailedLogins;
    private final int lockoutMinutes;
    private final String smsProvider;

    public AuthService(
            UserRepository userRepository,
            AuthRepositories.RoleRepository roleRepository,
            AuthRepositories.UserPreferenceRepository preferenceRepository,
            AuthRepositories.UserConsentRepository consentRepository,
            AuthRepositories.UserDeviceRepository deviceRepository,
            AuthRepositories.UserSessionRepository sessionRepository,
            AuthRepositories.OtpVerificationRepository otpRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuditService auditService,
            @Value("${lifeblood.security.max-failed-logins:5}") int maxFailedLogins,
            @Value("${lifeblood.security.lockout-minutes:15}") int lockoutMinutes,
            @Value("${lifeblood.notifications.sms-provider:local_console_log}") String smsProvider) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.preferenceRepository = preferenceRepository;
        this.consentRepository = consentRepository;
        this.deviceRepository = deviceRepository;
        this.sessionRepository = sessionRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
        this.maxFailedLogins = maxFailedLogins;
        this.lockoutMinutes = lockoutMinutes;
        this.smsProvider = smsProvider;
    }

    @Transactional
    public AuthDtos.AuthResponse signup(AuthDtos.SignupRequest req, String ipAddress, String userAgent) {
        if (!req.consentGranted()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Explicit voluntary and privacy consent is required.");
        }
        String roleCode = req.roleCode().trim().toUpperCase();
        if (!SELF_REGISTRATION_ROLES.contains(roleCode)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Selected role cannot be self-assigned.");
        }
        if (userRepository.existsByPhone(req.phone().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Phone number is already registered.");
        }
        String cleanEmail = (req.email() != null && !req.email().isBlank()) ? req.email().trim().toLowerCase() : null;
        if (cleanEmail != null && userRepository.existsByEmail(cleanEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email is already registered.");
        }

        Role role = roleRepository.findByCode(roleCode)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid role code."));

        User user = new User();
        user.setFullName(PrivacyMaskUtils.sanitizeText(req.fullName()));
        user.setPhone(req.phone().trim());
        user.setEmail(cleanEmail);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setDistrict(PrivacyMaskUtils.sanitizeText(req.district()));
        user.setCity(PrivacyMaskUtils.sanitizeText(req.city()));
        user.setPinCode(PrivacyMaskUtils.sanitizeText(req.pinCode()));
        user.setTimezone(req.timezone() != null && !req.timezone().isBlank() ? req.timezone().trim() : "Asia/Kolkata");
        user.getRoles().add(role);
        user = userRepository.save(user);

        UserPreference pref = new UserPreference();
        pref.setUserId(user.getId());
        pref.setLanguageCode(req.languageCode() != null && !req.languageCode().isBlank() ? req.languageCode() : "en");
        pref.setAppMode("EASY".equalsIgnoreCase(req.appMode()) ? "EASY" : "NORMAL");
        preferenceRepository.save(pref);

        UserConsent consent = new UserConsent();
        consent.setUserId(user.getId());
        consent.setConsentType("VOLUNTARY_PARTICIPATION_AND_PRIVACY");
        consent.setGranted(true);
        consent.setPolicyVersion("v1.0-zero-money");
        consentRepository.save(consent);

        auditService.record(user.getId(), roleCode, "USER_SIGNUP", "USER", String.valueOf(user.getId()),
                "Account created with Zero Money voluntary consent", ipAddress, "INFO");

        return issueSession(user, pref, "Web Browser", "signup-device", ipAddress, userAgent);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req, String ipAddress, String userAgent) {
        String id = req.identifier().trim();
        User user = userRepository.findByPhoneOrEmail(id, id.toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials."));

        if ("BLOCKED".equalsIgnoreCase(user.getAccountStatus()) || "DELETED".equalsIgnoreCase(user.getAccountStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account is not active.");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(Instant.now())) {
            throw new ApiException(HttpStatus.LOCKED, "Account temporarily locked due to repeated failed attempts.");
        }

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);
            if (attempts >= maxFailedLogins) {
                user.setLockedUntil(Instant.now().plus(lockoutMinutes, ChronoUnit.MINUTES));
                auditService.record(user.getId(), "USER", "SUSPICIOUS_LOGIN_LOCKOUT", "USER", String.valueOf(user.getId()),
                        "Locked after " + attempts + " failed login attempts", ipAddress, "ALERT");
            }
            userRepository.save(user);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials.");
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        UserPreference pref = preferenceRepository.findById(user.getId()).orElseGet(() -> {
            UserPreference p = new UserPreference();
            p.setUserId(user.getId());
            return preferenceRepository.save(p);
        });

        String fp = req.deviceFingerprint() != null && !req.deviceFingerprint().isBlank()
                ? req.deviceFingerprint()
                : UUID.randomUUID().toString();
        String label = req.deviceLabel() != null && !req.deviceLabel().isBlank() ? req.deviceLabel() : "Browser Device";

        return issueSession(user, pref, label, fp, ipAddress, userAgent);
    }

    @Transactional
    public void logout(AuthPrincipal principal) {
        if (principal == null || principal.tokenId() == null) return;
        sessionRepository.findByTokenId(principal.tokenId()).ifPresent(session -> {
            session.setRevoked(true);
            sessionRepository.save(session);
        });
        auditService.record(principal.userId(), String.join(",", principal.roles()), "USER_LOGOUT",
                "SESSION", principal.tokenId(), "Session revoked on logout", null, "INFO");
    }

    @Transactional
    public String requestOtp(AuthDtos.OtpRequest req) {
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        OtpVerification otp = new OtpVerification();
        otp.setTargetIdentifier(req.identifier().trim());
        otp.setChannel(req.channel().toUpperCase());
        otp.setPurpose(req.purpose().toUpperCase());
        otp.setOtpHash(passwordEncoder.encode(code));
        otp.setExpiresAt(Instant.now().plus(10, ChronoUnit.MINUTES));
        otpRepository.save(otp);

        if ("local_console_log".equalsIgnoreCase(smsProvider)) {
            log.info("[LOCAL DEV OTP SIMULATION - NOT REAL SMS] target={} purpose={} code={}",
                    PrivacyMaskUtils.maskPhone(req.identifier()), otp.getPurpose(), code);
            return "LOCAL_DEV_SIMULATION";
        }
        return "DISPATCHED";
    }

    @Transactional
    public boolean verifyOtp(AuthDtos.OtpVerifyRequest req) {
        OtpVerification otp = otpRepository
                .findTopByTargetIdentifierAndPurposeAndConsumedFalseOrderByCreatedAtDesc(
                        req.identifier().trim(), req.purpose().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No active OTP found."));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP has expired.");
        }
        if (!passwordEncoder.matches(req.otp().trim(), otp.getOtpHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid OTP code.");
        }
        otp.setConsumed(true);
        otpRepository.save(otp);

        userRepository.findByPhoneOrEmail(req.identifier().trim(), req.identifier().trim().toLowerCase())
                .ifPresent(user -> {
                    if (req.identifier().contains("@")) user.setEmailVerified(true);
                    else user.setPhoneVerified(true);
                    userRepository.save(user);
                });
        return true;
    }

    @Transactional
    public void resetPassword(AuthDtos.PasswordResetRequest req) {
        verifyOtp(new AuthDtos.OtpVerifyRequest(req.identifier(), "PASSWORD_RESET", req.otp()));
        User user = userRepository.findByPhoneOrEmail(req.identifier().trim(), req.identifier().trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);
        auditService.record(user.getId(), "USER", "PASSWORD_RESET", "USER", String.valueOf(user.getId()),
                "Password reset verified via OTP", null, "INFO");
    }

    private AuthDtos.AuthResponse issueSession(
            User user, UserPreference pref, String deviceLabel, String fingerprint, String ip, String ua) {
        UserDevice device = deviceRepository.findByUserIdAndDeviceFingerprint(user.getId(), fingerprint)
                .orElseGet(() -> {
                    UserDevice d = new UserDevice();
                    d.setUserId(user.getId());
                    d.setDeviceFingerprint(fingerprint);
                    d.setDeviceLabel(PrivacyMaskUtils.sanitizeText(deviceLabel));
                    d.setUserAgent(ua != null && ua.length() > 240 ? ua.substring(0, 240) : ua);
                    return d;
                });
        device.setLastSeenAt(Instant.now());
        device = deviceRepository.save(device);

        String tokenId = UUID.randomUUID().toString();
        String refreshToken = UUID.randomUUID().toString();

        UserSession session = new UserSession();
        session.setUserId(user.getId());
        session.setDeviceId(device.getId());
        session.setTokenId(tokenId);
        session.setRefreshTokenHash(passwordEncoder.encode(refreshToken));
        session.setIpAddress(ip);
        session.setExpiresAt(Instant.now().plusMillis(jwtService.getRefreshExpirationMs()));
        sessionRepository.save(session);

        Set<String> roleCodes = user.getRoles().stream().map(Role::getCode).collect(Collectors.toSet());
        String identifier = user.getPhone() != null ? user.getPhone() : user.getEmail();
        String accessToken = jwtService.generateAccessToken(user.getId(), identifier, tokenId, roleCodes);

        AuthDtos.UserSummary summary = new AuthDtos.UserSummary(
                user.getId(),
                user.getFullName(),
                PrivacyMaskUtils.maskPhone(user.getPhone()),
                PrivacyMaskUtils.maskEmail(user.getEmail()),
                user.isPhoneVerified(),
                user.isEmailVerified(),
                user.getDistrict(),
                user.getCity(),
                user.getTimezone(),
                roleCodes
        );
        return new AuthDtos.AuthResponse(accessToken, refreshToken, summary, pref);
    }
}

package org.lifeblood.auth;

import org.lifeblood.audit.AuditService;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/account")
public class AccountController {

    private final UserRepository userRepository;
    private final AuthRepositories.UserPreferenceRepository preferenceRepository;
    private final AuthRepositories.UserConsentRepository consentRepository;
    private final AuthRepositories.UserDeviceRepository deviceRepository;
    private final AuthRepositories.UserSessionRepository sessionRepository;
    private final AuditService auditService;

    public AccountController(
            UserRepository userRepository,
            AuthRepositories.UserPreferenceRepository preferenceRepository,
            AuthRepositories.UserConsentRepository consentRepository,
            AuthRepositories.UserDeviceRepository deviceRepository,
            AuthRepositories.UserSessionRepository sessionRepository,
            AuditService auditService) {
        this.userRepository = userRepository;
        this.preferenceRepository = preferenceRepository;
        this.consentRepository = consentRepository;
        this.deviceRepository = deviceRepository;
        this.sessionRepository = sessionRepository;
        this.auditService = auditService;
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(@AuthenticationPrincipal AuthPrincipal principal) {
        User u = userRepository.findById(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        UserPreference pref = preferenceRepository.findById(u.getId()).orElse(new UserPreference());
        return ResponseEntity.ok(Map.of(
                "id", u.getId(),
                "fullName", u.getFullName(),
                "maskedPhone", PrivacyMaskUtils.maskPhone(u.getPhone()),
                "maskedEmail", PrivacyMaskUtils.maskEmail(u.getEmail()),
                "district", u.getDistrict() == null ? "" : u.getDistrict(),
                "city", u.getCity() == null ? "" : u.getCity(),
                "pinCode", u.getPinCode() == null ? "" : u.getPinCode(),
                "timezone", u.getTimezone(),
                "roles", principal.roles(),
                "preferences", pref
        ));
    }

    @PutMapping("/preferences")
    @Transactional
    public ResponseEntity<UserPreference> updatePreferences(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody UserPreference req) {
        UserPreference pref = preferenceRepository.findById(principal.userId()).orElseGet(() -> {
            UserPreference p = new UserPreference();
            p.setUserId(principal.userId());
            return p;
        });
        if (req.getLanguageCode() != null) pref.setLanguageCode(req.getLanguageCode());
        if (req.getAppMode() != null) pref.setAppMode(req.getAppMode());
        pref.setHighContrast(req.isHighContrast());
        pref.setDarkMode(req.isDarkMode());
        pref.setSlowVoice(req.isSlowVoice());
        if (req.getFontScale() != null) pref.setFontScale(req.getFontScale());
        pref.setNotifyInApp(req.isNotifyInApp());
        pref.setNotifyEmergencyNight(req.isNotifyEmergencyNight());
        pref.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(preferenceRepository.save(pref));
    }

    @PutMapping("/profile")
    @Transactional
    public ResponseEntity<Map<String, String>> updateProfile(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, String> body) {
        User u = userRepository.findById(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (body.containsKey("fullName") && !body.get("fullName").isBlank()) {
            u.setFullName(PrivacyMaskUtils.sanitizeText(body.get("fullName")));
        }
        if (body.containsKey("district")) u.setDistrict(PrivacyMaskUtils.sanitizeText(body.get("district")));
        if (body.containsKey("city")) u.setCity(PrivacyMaskUtils.sanitizeText(body.get("city")));
        if (body.containsKey("pinCode")) u.setPinCode(PrivacyMaskUtils.sanitizeText(body.get("pinCode")));
        if (body.containsKey("timezone") && !body.get("timezone").isBlank()) {
            u.setTimezone(body.get("timezone").trim());
        }
        u.setUpdatedAt(Instant.now());
        userRepository.save(u);
        return ResponseEntity.ok(Map.of("status", "profile_updated"));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<UserSession>> activeSessions(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(sessionRepository.findByUserIdAndRevokedFalseOrderByCreatedAtDesc(principal.userId()));
    }

    @DeleteMapping("/sessions/{sessionId}")
    @Transactional
    public ResponseEntity<Map<String, String>> revokeSession(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long sessionId) {
        UserSession s = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Session not found"));
        if (!s.getUserId().equals(principal.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot revoke another user's session");
        }
        s.setRevoked(true);
        sessionRepository.save(s);
        return ResponseEntity.ok(Map.of("status", "session_revoked"));
    }

    @GetMapping("/devices")
    public ResponseEntity<List<UserDevice>> devices(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(deviceRepository.findByUserIdOrderByLastSeenAtDesc(principal.userId()));
    }

    @GetMapping("/consents")
    public ResponseEntity<List<UserConsent>> consents(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(consentRepository.findByUserIdOrderByRecordedAtDesc(principal.userId()));
    }

    @PostMapping("/consents")
    @Transactional
    public ResponseEntity<UserConsent> updateConsent(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        UserConsent consent = new UserConsent();
        consent.setUserId(principal.userId());
        consent.setConsentType(String.valueOf(body.getOrDefault("consentType", "DATA_SHARING")));
        consent.setGranted(Boolean.parseBoolean(String.valueOf(body.getOrDefault("granted", false))));
        consent.setPolicyVersion("v1.0-zero-money");
        return ResponseEntity.ok(consentRepository.save(consent));
    }

    @PostMapping("/deletion-request")
    @Transactional
    public ResponseEntity<Map<String, String>> requestAccountDeletion(
            @AuthenticationPrincipal AuthPrincipal principal) {
        User u = userRepository.findById(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        u.setDeletionRequestedAt(Instant.now());
        u.setAccountStatus("DELETION_PENDING");
        userRepository.save(u);
        auditService.record(u.getId(), String.join(",", principal.roles()), "ACCOUNT_DELETION_REQUESTED",
                "USER", String.valueOf(u.getId()), "User requested privacy account deletion", null, "INFO");
        return ResponseEntity.ok(Map.of("status", "deletion_requested"));
    }
}

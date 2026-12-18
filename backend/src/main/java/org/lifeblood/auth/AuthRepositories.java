package org.lifeblood.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AuthRepositories {
    interface RoleRepository extends JpaRepository<Role, Long> {
        Optional<Role> findByCode(String code);
    }

    interface UserPreferenceRepository extends JpaRepository<UserPreference, Long> {}

    interface UserConsentRepository extends JpaRepository<UserConsent, Long> {
        List<UserConsent> findByUserIdOrderByRecordedAtDesc(Long userId);
    }

    interface UserDeviceRepository extends JpaRepository<UserDevice, Long> {
        List<UserDevice> findByUserIdOrderByLastSeenAtDesc(Long userId);
        Optional<UserDevice> findByUserIdAndDeviceFingerprint(Long userId, String fingerprint);
    }

    interface UserSessionRepository extends JpaRepository<UserSession, Long> {
        Optional<UserSession> findByTokenId(String tokenId);
        List<UserSession> findByUserIdAndRevokedFalseOrderByCreatedAtDesc(Long userId);
    }

    interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
        Optional<OtpVerification> findTopByTargetIdentifierAndPurposeAndConsumedFalseOrderByCreatedAtDesc(String targetIdentifier, String purpose);
        void deleteByExpiresAtBefore(Instant cutoff);
    }
}

package org.lifeblood.donor;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DonorRepositories {
    interface DonorProfileRepository extends JpaRepository<DonorProfile, Long> {
        List<DonorProfile> findByBloodGroupAndAvailabilityStatusAndConsentGrantedTrue(String bloodGroup, String status);
        List<DonorProfile> findByAvailabilityStatusAndConsentGrantedTrue(String status);
        List<DonorProfile> findByNightAvailabilityEnabledTrueAndConsentGrantedTrue();
        Optional<DonorProfile> findByReferralCode(String referralCode);
        long countByDonorVerifiedTrue();
        long countByAvailabilityStatus(String status);
    }

    interface DonorAvailabilityRepository extends JpaRepository<DonorEntities.DonorAvailability, Long> {
        List<DonorEntities.DonorAvailability> findByDonorUserIdOrderByAvailableDateAsc(Long donorUserId);
        Optional<DonorEntities.DonorAvailability> findByDonorUserIdAndAvailableDate(Long donorUserId, LocalDate date);
    }

    interface DonorBlockRepository extends JpaRepository<DonorEntities.DonorBlock, Long> {
        List<DonorEntities.DonorBlock> findByReporterUserId(Long reporterUserId);
        boolean existsByReporterUserIdAndBlockedDonorUserId(Long reporterUserId, Long blockedDonorUserId);
    }

    interface DonationAppointmentRepository extends JpaRepository<DonorEntities.DonationAppointment, Long> {
        List<DonorEntities.DonationAppointment> findByDonorUserIdOrderByScheduledAtDesc(Long donorUserId);
    }

    interface DonationRecordRepository extends JpaRepository<DonorEntities.DonationRecord, Long> {
        List<DonorEntities.DonationRecord> findByDonorUserIdOrderByDonatedAtDesc(Long donorUserId);
    }
}

package org.lifeblood.community;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommunityRepositories {
    interface NgoRepository extends JpaRepository<CommunityEntities.Ngo, Long> {
        List<CommunityEntities.Ngo> findByVerificationStatusOrderByNameAsc(String status);
        Optional<CommunityEntities.Ngo> findFirstByOwnerUserId(Long ownerUserId);
    }

    interface VolunteerRepository extends JpaRepository<CommunityEntities.Volunteer, Long> {
        List<CommunityEntities.Volunteer> findByNightAvailableTrue();
        long countByVerifiedTrue();
    }

    interface DonationCampaignRepository extends JpaRepository<CommunityEntities.DonationCampaign, Long> {
        List<CommunityEntities.DonationCampaign> findAllByOrderByStartAtAsc();
    }

    interface CampaignRegistrationRepository extends JpaRepository<CommunityEntities.CampaignRegistration, Long> {
        boolean existsByCampaignIdAndUserId(Long campaignId, Long userId);
    }

    interface DisasterEventRepository extends JpaRepository<CommunityEntities.DisasterEvent, Long> {
        List<CommunityEntities.DisasterEvent> findAllByOrderByCreatedAtDesc();
        List<CommunityEntities.DisasterEvent> findByActiveTrueOrderByCreatedAtDesc();
    }

    interface FeedbackRepository extends JpaRepository<CommunityEntities.Feedback, Long> {
        List<CommunityEntities.Feedback> findAllByOrderByCreatedAtDesc();
        List<CommunityEntities.Feedback> findByUserIdOrderByCreatedAtDesc(Long userId);
    }

    interface ComplaintRepository extends JpaRepository<CommunityEntities.Complaint, Long> {
        List<CommunityEntities.Complaint> findAllByOrderByCreatedAtDesc();
        List<CommunityEntities.Complaint> findByUserIdOrderByCreatedAtDesc(Long userId);
    }
}

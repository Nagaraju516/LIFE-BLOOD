package org.lifeblood.community;

import org.lifeblood.audit.AuditService;
import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class CommunityAndFeedbackController {

    private final CommunityRepositories.NgoRepository ngoRepo;
    private final CommunityRepositories.VolunteerRepository volRepo;
    private final CommunityRepositories.DonationCampaignRepository campRepo;
    private final CommunityRepositories.CampaignRegistrationRepository campRegRepo;
    private final CommunityRepositories.DisasterEventRepository disasterRepo;
    private final CommunityRepositories.FeedbackRepository feedbackRepo;
    private final CommunityRepositories.ComplaintRepository complaintRepo;
    private final AuditService auditService;

    public CommunityAndFeedbackController(
            CommunityRepositories.NgoRepository ngoRepo,
            CommunityRepositories.VolunteerRepository volRepo,
            CommunityRepositories.DonationCampaignRepository campRepo,
            CommunityRepositories.CampaignRegistrationRepository campRegRepo,
            CommunityRepositories.DisasterEventRepository disasterRepo,
            CommunityRepositories.FeedbackRepository feedbackRepo,
            CommunityRepositories.ComplaintRepository complaintRepo,
            AuditService auditService) {
        this.ngoRepo = ngoRepo;
        this.volRepo = volRepo;
        this.campRepo = campRepo;
        this.campRegRepo = campRegRepo;
        this.disasterRepo = disasterRepo;
        this.feedbackRepo = feedbackRepo;
        this.complaintRepo = complaintRepo;
        this.auditService = auditService;
    }

    @GetMapping("/community/public")
    public ResponseEntity<Map<String, Object>> publicCommunity() {
        return ResponseEntity.ok(Map.of(
                "verifiedNgos", ngoRepo.findByVerificationStatusOrderByNameAsc("VERIFIED"),
                "campaigns", campRepo.findAllByOrderByStartAtAsc(),
                "nightVolunteerCount", volRepo.findByNightAvailableTrue().size()
        ));
    }

    @PostMapping("/volunteers/profile")
    @PreAuthorize("hasAnyRole('VOLUNTEER','DONOR','ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<CommunityEntities.Volunteer> saveVolunteer(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        CommunityEntities.Volunteer v = volRepo.findById(principal.userId()).orElseGet(() -> {
            CommunityEntities.Volunteer nv = new CommunityEntities.Volunteer();
            nv.setUserId(principal.userId());
            return nv;
        });
        v.setNetworkLevel(String.valueOf(body.getOrDefault("networkLevel", "VILLAGE")).toUpperCase());
        v.setGroupName(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("groupName", ""))));
        v.setDistrict(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("district", ""))));
        v.setMandal(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("mandal", ""))));
        v.setVillageOrWard(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("villageOrWard", ""))));
        v.setNightAvailable(Boolean.parseBoolean(String.valueOf(body.getOrDefault("nightAvailable", false))));
        return ResponseEntity.ok(volRepo.save(v));
    }

    @PostMapping("/volunteers/assist-request")
    @Transactional
    public ResponseEntity<Map<String, String>> requestEasyModeAssist(@RequestBody Map<String, String> body) {
        String phone = PrivacyMaskUtils.maskPhone(body.get("phone"));
        auditService.record(null, "EASY_MODE_USER", "VOLUNTEER_ASSIST_REQUESTED",
                "VOLUNTEER_ASSIST", phone, "Language=" + body.getOrDefault("language", "en"), null, "INFO");
        return ResponseEntity.ok(Map.of(
                "status", "REQUEST_RECORDED",
                "message", "Volunteer help request logged for coordinator review."
        ));
    }

    @PostMapping("/ngos/register")
    @PreAuthorize("hasRole('NGO')")
    @Transactional
    public ResponseEntity<CommunityEntities.Ngo> registerNgo(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, String> body) {
        CommunityEntities.Ngo ngo = ngoRepo.findFirstByOwnerUserId(principal.userId()).orElseGet(CommunityEntities.Ngo::new);
        ngo.setOwnerUserId(principal.userId());
        ngo.setName(PrivacyMaskUtils.sanitizeText(body.get("name")));
        ngo.setRegistrationId(PrivacyMaskUtils.sanitizeText(body.get("registrationId")));
        ngo.setDistrict(PrivacyMaskUtils.sanitizeText(body.get("district")));
        ngo.setState(PrivacyMaskUtils.sanitizeText(body.getOrDefault("state", "Telangana")));
        ngo.setContactPhone(PrivacyMaskUtils.sanitizeText(body.get("contactPhone")));
        ngo.setFocusArea(PrivacyMaskUtils.sanitizeText(body.getOrDefault("focusArea", "Voluntary Blood Donation")));
        ngo.setVerificationStatus("PENDING_VERIFICATION");
        return ResponseEntity.ok(ngoRepo.save(ngo));
    }

    @PostMapping("/community/campaigns")
    @PreAuthorize("hasAnyRole('NGO','VOLUNTEER','ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<CommunityEntities.DonationCampaign> createCampaign(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        CommunityEntities.DonationCampaign c = new CommunityEntities.DonationCampaign();
        c.setOrganizerUserId(principal.userId());
        c.setTitle(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("title"))));
        c.setCampaignType(String.valueOf(body.getOrDefault("campaignType", "CAMP")).toUpperCase());
        c.setLocation(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("location"))));
        c.setDistrict(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("district"))));
        c.setStartAt(Instant.parse(String.valueOf(body.get("startAt"))));
        c.setEndAt(Instant.parse(String.valueOf(body.get("endAt"))));
        return ResponseEntity.ok(campRepo.save(c));
    }

    @PostMapping("/community/campaigns/{id}/register")
    @Transactional
    public ResponseEntity<Map<String, Object>> registerForCampaign(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id) {
        CommunityEntities.DonationCampaign camp = campRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Campaign not found"));
        if (!campRegRepo.existsByCampaignIdAndUserId(id, principal.userId())) {
            CommunityEntities.CampaignRegistration reg = new CommunityEntities.CampaignRegistration();
            reg.setCampaignId(id);
            reg.setUserId(principal.userId());
            campRegRepo.save(reg);
            camp.setRegisteredCount(camp.getRegisteredCount() + 1);
            campRepo.save(camp);
        }
        return ResponseEntity.ok(Map.of("campaignId", id, "registeredCount", camp.getRegisteredCount()));
    }

    // --- Disaster Response Network ---
    @GetMapping("/disasters/public")
    public ResponseEntity<Map<String, Object>> publicDisasters() {
        return ResponseEntity.ok(Map.of(
                "activeEvents", disasterRepo.findByActiveTrueOrderByCreatedAtDesc(),
                "history", disasterRepo.findAllByOrderByCreatedAtDesc(),
                "officialDisclaimer", "LIFE BLOOD coordinates voluntary blood support and does NOT replace official government disaster/emergency services (112 / 108 / 1078)."
        ));
    }

    @PostMapping("/disasters")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','NGO','VOLUNTEER')")
    @Transactional
    public ResponseEntity<CommunityEntities.DisasterEvent> createDisaster(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, String> body) {
        CommunityEntities.DisasterEvent ev = new CommunityEntities.DisasterEvent();
        ev.setTitle(PrivacyMaskUtils.sanitizeText(body.get("title")));
        ev.setDisasterType(body.getOrDefault("disasterType", "FLOOD").toUpperCase());
        ev.setSeverity(body.getOrDefault("severity", "HIGH").toUpperCase());
        ev.setDistrict(PrivacyMaskUtils.sanitizeText(body.get("district")));
        ev.setState(PrivacyMaskUtils.sanitizeText(body.getOrDefault("state", "Telangana")));
        ev.setDescription(PrivacyMaskUtils.sanitizeText(body.get("description")));
        ev.setCreatedByUserId(principal.userId());
        return ResponseEntity.ok(disasterRepo.save(ev));
    }

    // --- Feedback & Complaints ---
    @PostMapping("/feedback")
    @Transactional
    public ResponseEntity<CommunityEntities.Feedback> submitFeedback(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        int rating = Math.max(1, Math.min(5, Integer.parseInt(String.valueOf(body.getOrDefault("rating", 5)))));
        boolean anon = Boolean.parseBoolean(String.valueOf(body.getOrDefault("anonymous", false)));
        CommunityEntities.Feedback fb = new CommunityEntities.Feedback();
        fb.setUserId(anon || principal == null ? null : principal.userId());
        fb.setCategory(String.valueOf(body.getOrDefault("category", "APP_EXPERIENCE")).toUpperCase());
        fb.setRating(rating);
        fb.setMessage(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("message", ""))));
        if (body.get("voiceTranscript") != null) {
            fb.setVoiceTranscript(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("voiceTranscript"))));
        }
        if (body.get("attachmentDocId") != null) {
            fb.setAttachmentDocId(Long.valueOf(String.valueOf(body.get("attachmentDocId"))));
        }
        fb.setAnonymous(anon);
        fb.setSuggestion(Boolean.parseBoolean(String.valueOf(body.getOrDefault("suggestion", false))));
        return ResponseEntity.ok(feedbackRepo.save(fb));
    }

    @GetMapping("/feedback/mine")
    public ResponseEntity<List<CommunityEntities.Feedback>> myFeedback(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(feedbackRepo.findByUserIdOrderByCreatedAtDesc(principal.userId()));
    }

    @PostMapping("/complaints")
    @Transactional
    public ResponseEntity<CommunityEntities.Complaint> submitComplaint(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        boolean anon = Boolean.parseBoolean(String.valueOf(body.getOrDefault("anonymous", false)));
        CommunityEntities.Complaint c = new CommunityEntities.Complaint();
        c.setUserId(anon ? null : principal.userId());
        c.setTargetType(String.valueOf(body.getOrDefault("targetType", "GENERAL")).toUpperCase());
        c.setTargetId(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("targetId", ""))));
        c.setSubject(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("subject"))));
        c.setDescription(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("description"))));
        c.setAnonymous(anon);
        return ResponseEntity.ok(complaintRepo.save(c));
    }

    @GetMapping("/complaints/mine")
    public ResponseEntity<List<CommunityEntities.Complaint>> myComplaints(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(complaintRepo.findByUserIdOrderByCreatedAtDesc(principal.userId()));
    }
}

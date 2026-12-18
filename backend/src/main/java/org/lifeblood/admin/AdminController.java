package org.lifeblood.admin;

import org.lifeblood.audit.AuditService;
import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.auth.AuthRepositories;
import org.lifeblood.auth.Role;
import org.lifeblood.auth.User;
import org.lifeblood.auth.UserRepository;
import org.lifeblood.awareness.AwarenessEntities;
import org.lifeblood.awareness.AwarenessRepositories;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.lifeblood.community.CommunityEntities;
import org.lifeblood.community.CommunityRepositories;
import org.lifeblood.donor.DonorRepositories;
import org.lifeblood.institution.InstitutionEntities;
import org.lifeblood.institution.InstitutionRepositories;
import org.lifeblood.request.RequestRepositories;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final AuthRepositories.RoleRepository roleRepo;
    private final DonorRepositories.DonorProfileRepository donorRepo;
    private final InstitutionRepositories.HospitalRepository hospitalRepo;
    private final InstitutionRepositories.BloodBankRepository bankRepo;
    private final CommunityRepositories.NgoRepository ngoRepo;
    private final CommunityRepositories.FeedbackRepository feedbackRepo;
    private final CommunityRepositories.ComplaintRepository complaintRepo;
    private final RequestRepositories.BloodRequestRepository requestRepo;
    private final AwarenessRepositories.AwarenessContentRepository contentRepo;
    private final AuditService auditService;
    private final ImpactAnalyticsService impactService;

    public AdminController(
            UserRepository userRepo,
            AuthRepositories.RoleRepository roleRepo,
            DonorRepositories.DonorProfileRepository donorRepo,
            InstitutionRepositories.HospitalRepository hospitalRepo,
            InstitutionRepositories.BloodBankRepository bankRepo,
            CommunityRepositories.NgoRepository ngoRepo,
            CommunityRepositories.FeedbackRepository feedbackRepo,
            CommunityRepositories.ComplaintRepository complaintRepo,
            RequestRepositories.BloodRequestRepository requestRepo,
            AwarenessRepositories.AwarenessContentRepository contentRepo,
            AuditService auditService,
            ImpactAnalyticsService impactService) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.donorRepo = donorRepo;
        this.hospitalRepo = hospitalRepo;
        this.bankRepo = bankRepo;
        this.ngoRepo = ngoRepo;
        this.feedbackRepo = feedbackRepo;
        this.complaintRepo = complaintRepo;
        this.requestRepo = requestRepo;
        this.contentRepo = contentRepo;
        this.auditService = auditService;
        this.impactService = impactService;
    }

    @GetMapping("/overview")
    @PreAuthorize("hasAnyRole('MODERATOR','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> overview() {
        return ResponseEntity.ok(Map.of(
                "impact", impactService.buildVerifiedImpactSummary(),
                "usersCount", userRepo.count(),
                "hospitals", hospitalRepo.findAll(),
                "bloodBanks", bankRepo.findAll(),
                "ngos", ngoRepo.findAll(),
                "feedback", feedbackRepo.findAllByOrderByCreatedAtDesc(),
                "complaints", complaintRepo.findAllByOrderByCreatedAtDesc(),
                "recentRequests", requestRepo.findTop50ByOrderByCreatedAtDesc(),
                "auditLogs", auditService.latestLogs(),
                "securityAlerts", auditService.securityAlerts()
        ));
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> users() {
        return ResponseEntity.ok(userRepo.findAll().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("fullName", u.getFullName());
            m.put("maskedPhone", PrivacyMaskUtils.maskPhone(u.getPhone()));
            m.put("district", u.getDistrict());
            m.put("accountStatus", u.getAccountStatus());
            m.put("roles", u.getRoles().stream().map(Role::getCode).toList());
            return m;
        }).toList());
    }

    @PostMapping("/users/{userId}/status")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<Map<String, String>> setUserStatus(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long userId,
            @RequestBody Map<String, String> body) {
        User u = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        String status = body.getOrDefault("status", "ACTIVE").toUpperCase();
        u.setAccountStatus(status);
        userRepo.save(u);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "USER_STATUS_CHANGED", "USER", String.valueOf(userId), "New status=" + status, null, "ALERT");
        return ResponseEntity.ok(Map.of("status", status));
    }

    @PostMapping("/users/{userId}/grant-role")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<Map<String, String>> grantRole(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long userId,
            @RequestBody Map<String, String> body) {
        User u = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        String roleCode = body.get("roleCode").toUpperCase();
        Role role = roleRepo.findByCode(roleCode)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid role"));
        u.getRoles().add(role);
        userRepo.save(u);
        auditService.record(principal.userId(), "SUPER_ADMIN", "ROLE_GRANTED",
                "USER", String.valueOf(userId), "Granted role " + roleCode, null, "ALERT");
        return ResponseEntity.ok(Map.of("granted", roleCode));
    }

    @PostMapping("/hospitals/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<InstitutionEntities.Hospital> verifyHospital(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        InstitutionEntities.Hospital h = hospitalRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Hospital not found"));
        String status = body.getOrDefault("status", "VERIFIED").toUpperCase();
        h.setVerificationStatus(status);
        h.setVerifiedByUserId(principal.userId());
        h.setVerifiedAt(Instant.now());
        h.setUpdatedAt(Instant.now());
        h = hospitalRepo.save(h);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "HOSPITAL_" + status, "HOSPITAL", String.valueOf(id), h.getName(), null, "INFO");
        return ResponseEntity.ok(h);
    }

    @PostMapping("/blood-banks/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodBank> verifyBloodBank(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        InstitutionEntities.BloodBank b = bankRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Blood bank not found"));
        String status = body.getOrDefault("status", "VERIFIED").toUpperCase();
        b.setVerificationStatus(status);
        b.setVerifiedByUserId(principal.userId());
        b.setVerifiedAt(Instant.now());
        b = bankRepo.save(b);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "BLOOD_BANK_" + status, "BLOOD_BANK", String.valueOf(id), b.getName(), null, "INFO");
        return ResponseEntity.ok(b);
    }

    @PostMapping("/ngos/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<CommunityEntities.Ngo> verifyNgo(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        CommunityEntities.Ngo ngo = ngoRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NGO not found"));
        String status = body.getOrDefault("status", "VERIFIED").toUpperCase();
        ngo.setVerificationStatus(status);
        ngo.setVerifiedByUserId(principal.userId());
        ngo.setVerifiedAt(Instant.now());
        ngo = ngoRepo.save(ngo);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "NGO_" + status, "NGO", String.valueOf(id), ngo.getName(), null, "INFO");
        return ResponseEntity.ok(ngo);
    }

    @PostMapping("/donors/{userId}/verify")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','HOSPITAL')")
    @Transactional
    public ResponseEntity<Map<String, Object>> verifyDonor(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long userId) {
        var dp = donorRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Donor profile not found"));
        dp.setDonorVerified(true);
        donorRepo.save(dp);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "DONOR_VERIFIED", "DONOR", String.valueOf(userId), "Donor verified", null, "INFO");
        return ResponseEntity.ok(Map.of("userId", userId, "verified", true));
    }

    @PostMapping("/feedback/{id}/moderate")
    @PreAuthorize("hasAnyRole('MODERATOR','ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<CommunityEntities.Feedback> moderateFeedback(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        CommunityEntities.Feedback fb = feedbackRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Feedback not found"));
        fb.setStatus(body.getOrDefault("status", "REVIEWED").toUpperCase());
        fb.setAdminReply(PrivacyMaskUtils.sanitizeText(body.get("adminReply")));
        fb.setReviewedByUserId(principal.userId());
        fb.setReviewedAt(Instant.now());
        fb = feedbackRepo.save(fb);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "FEEDBACK_MODERATED", "FEEDBACK", String.valueOf(id), fb.getStatus(), null, "INFO");
        return ResponseEntity.ok(fb);
    }

    @PostMapping("/complaints/{id}/moderate")
    @PreAuthorize("hasAnyRole('MODERATOR','ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<CommunityEntities.Complaint> moderateComplaint(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        CommunityEntities.Complaint c = complaintRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found"));
        String status = body.getOrDefault("status", "REVIEWED").toUpperCase();
        c.setStatus(status);
        c.setAdminReply(PrivacyMaskUtils.sanitizeText(body.get("adminReply")));
        c.setAssignedAdminUserId(principal.userId());
        if ("RESOLVED".equals(status)) c.setResolvedAt(Instant.now());
        c = complaintRepo.save(c);
        auditService.record(principal.userId(), String.join(",", principal.roles()),
                "COMPLAINT_" + status, "COMPLAINT", String.valueOf(id), c.getSubject(), null, "INFO");
        return ResponseEntity.ok(c);
    }

    @PostMapping("/awareness")
    @PreAuthorize("hasAnyRole('MODERATOR','ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<AwarenessEntities.AwarenessContent> publishAwareness(
            @RequestBody AwarenessEntities.AwarenessContent item) {
        return ResponseEntity.ok(contentRepo.save(item));
    }
}

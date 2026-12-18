package org.lifeblood.institution;

import org.lifeblood.audit.AuditService;
import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.lifeblood.donor.DonorEntities;
import org.lifeblood.donor.DonorRepositories;
import org.lifeblood.request.BloodRequestService;
import org.lifeblood.request.RequestEntities;
import org.lifeblood.request.RequestRepositories;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/hospitals")
public class HospitalController {

    private final InstitutionRepositories.HospitalRepository hospitalRepo;
    private final InstitutionRepositories.HospitalBranchRepository branchRepo;
    private final InstitutionRepositories.HospitalStaffRepository staffRepo;
    private final RequestRepositories.BloodRequestRepository requestRepo;
    private final RequestRepositories.EmergencyCaseRepository emergencyCaseRepo;
    private final BloodRequestService requestService;
    private final DonorRepositories.DonationRecordRepository donationRecordRepo;
    private final DonorRepositories.DonorProfileRepository donorProfileRepo;
    private final AuditService auditService;

    public HospitalController(
            InstitutionRepositories.HospitalRepository hospitalRepo,
            InstitutionRepositories.HospitalBranchRepository branchRepo,
            InstitutionRepositories.HospitalStaffRepository staffRepo,
            RequestRepositories.BloodRequestRepository requestRepo,
            RequestRepositories.EmergencyCaseRepository emergencyCaseRepo,
            BloodRequestService requestService,
            DonorRepositories.DonationRecordRepository donationRecordRepo,
            DonorRepositories.DonorProfileRepository donorProfileRepo,
            AuditService auditService) {
        this.hospitalRepo = hospitalRepo;
        this.branchRepo = branchRepo;
        this.staffRepo = staffRepo;
        this.requestRepo = requestRepo;
        this.emergencyCaseRepo = emergencyCaseRepo;
        this.requestService = requestService;
        this.donationRecordRepo = donationRecordRepo;
        this.donorProfileRepo = donorProfileRepo;
        this.auditService = auditService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('HOSPITAL')")
    public ResponseEntity<Map<String, Object>> dashboard(@AuthenticationPrincipal AuthPrincipal principal) {
        InstitutionEntities.Hospital hosp = hospitalRepo.findFirstByOwnerUserId(principal.userId()).orElse(null);
        List<InstitutionEntities.HospitalBranch> branches = hosp != null ? branchRepo.findByHospitalId(hosp.getId()) : List.of();
        List<InstitutionEntities.HospitalStaff> staff = hosp != null ? staffRepo.findByHospitalId(hosp.getId()) : List.of();
        List<RequestEntities.BloodRequest> queue = requestRepo.findTop50ByOrderByCreatedAtDesc();

        return ResponseEntity.ok(Map.of(
                "hospital", hosp == null ? Map.of() : hosp,
                "branches", branches,
                "staff", staff,
                "requests", queue
        ));
    }

    @PostMapping("/register")
    @PreAuthorize("hasRole('HOSPITAL')")
    @Transactional
    public ResponseEntity<InstitutionEntities.Hospital> register(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.Hospital hosp = hospitalRepo.findFirstByOwnerUserId(principal.userId())
                .orElseGet(InstitutionEntities.Hospital::new);
        hosp.setOwnerUserId(principal.userId());
        hosp.setName(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("name"))));
        hosp.setRegistrationNumber(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("registrationNumber"))));
        hosp.setAddress(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("address"))));
        hosp.setCity(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("city"))));
        hosp.setDistrict(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("district"))));
        hosp.setState(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("state", "Telangana"))));
        hosp.setPinCode(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("pinCode"))));
        hosp.setEmergencyPhone(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("emergencyPhone"))));
        hosp.setGovernment(Boolean.parseBoolean(String.valueOf(body.getOrDefault("government", false))));
        if (body.get("licenseDocumentId") != null) {
            hosp.setLicenseDocumentId(Long.valueOf(String.valueOf(body.get("licenseDocumentId"))));
        }
        hosp.setVerificationStatus("PENDING_VERIFICATION");
        hosp = hospitalRepo.save(hosp);

        auditService.record(principal.userId(), "HOSPITAL", "HOSPITAL_REGISTERED",
                "HOSPITAL", String.valueOf(hosp.getId()), hosp.getName(), null, "INFO");
        return ResponseEntity.ok(hosp);
    }

    @PostMapping("/branches")
    @PreAuthorize("hasRole('HOSPITAL')")
    @Transactional
    public ResponseEntity<InstitutionEntities.HospitalBranch> addBranch(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, String> body) {
        InstitutionEntities.Hospital hosp = hospitalRepo.findFirstByOwnerUserId(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Register primary hospital first."));
        InstitutionEntities.HospitalBranch b = new InstitutionEntities.HospitalBranch();
        b.setHospitalId(hosp.getId());
        b.setBranchName(PrivacyMaskUtils.sanitizeText(body.get("branchName")));
        b.setAddress(PrivacyMaskUtils.sanitizeText(body.get("address")));
        b.setCity(PrivacyMaskUtils.sanitizeText(body.get("city")));
        b.setDistrict(PrivacyMaskUtils.sanitizeText(body.get("district")));
        b.setPinCode(PrivacyMaskUtils.sanitizeText(body.get("pinCode")));
        b.setContactPhone(PrivacyMaskUtils.sanitizeText(body.get("contactPhone")));
        return ResponseEntity.ok(branchRepo.save(b));
    }

    @PostMapping("/staff")
    @PreAuthorize("hasRole('HOSPITAL')")
    @Transactional
    public ResponseEntity<InstitutionEntities.HospitalStaff> addStaff(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.Hospital hosp = hospitalRepo.findFirstByOwnerUserId(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Register hospital first."));
        InstitutionEntities.HospitalStaff staff = new InstitutionEntities.HospitalStaff();
        staff.setHospitalId(hosp.getId());
        staff.setUserId(Long.valueOf(String.valueOf(body.get("userId"))));
        staff.setStaffRole(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("staffRole"))));
        staff.setLicenseId(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("licenseId", ""))));
        staff.setAuthorizedClinicalUpdates(Boolean.parseBoolean(String.valueOf(body.getOrDefault("authorizedClinicalUpdates", true))));
        return ResponseEntity.ok(staffRepo.save(staff));
    }

    @PostMapping("/requests/{requestId}/clinical-status")
    @PreAuthorize("hasRole('HOSPITAL')")
    @Transactional
    public ResponseEntity<RequestEntities.BloodRequest> updateClinicalStatus(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long requestId,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.Hospital hosp = hospitalRepo.findFirstByOwnerUserId(principal.userId()).orElse(null);
        if (hosp != null && !"VERIFIED".equalsIgnoreCase(hosp.getVerificationStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only verified hospitals can approve or update clinical statuses.");
        }

        RequestEntities.BloodRequest req = requestRepo.findById(requestId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found."));

        String action = String.valueOf(body.getOrDefault("action", "APPROVE")).toUpperCase();
        String remarks = PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("remarks", action)));

        if ("APPROVE".equals(action)) {
            req = requestService.transitionStatus(requestId, "VERIFIED_SEARCHING", principal.userId(), remarks);
            emergencyCaseRepo.findByRequestId(requestId).ifPresent(ec -> {
                ec.setConfirmedHospitalAck(true);
                emergencyCaseRepo.save(ec);
            });
        } else if ("CROSS_MATCH_COMPATIBLE".equals(action) || "CROSS_MATCH_IN_PROGRESS".equals(action)) {
            req.setClinicalCrossMatchStatus(action);
            requestRepo.save(req);
            req = requestService.transitionStatus(requestId, "CROSS_MATCH_IN_PROGRESS", principal.userId(), remarks);
        } else if ("COMPLETE_TRANSFUSION".equals(action)) {
            req.setClinicalCrossMatchStatus("TRANSFUSION_COMPLETED");
            requestRepo.save(req);
            req = requestService.transitionStatus(requestId, "COMPLETED_VERIFIED", principal.userId(), remarks);

            if (body.get("donorUserId") != null && !String.valueOf(body.get("donorUserId")).isBlank()) {
                Long donorId = Long.valueOf(String.valueOf(body.get("donorUserId")));
                DonorEntities.DonationRecord rec = new DonorEntities.DonationRecord();
                rec.setDonorUserId(donorId);
                rec.setRequestId(req.getId());
                rec.setHospitalId(hosp != null ? hosp.getId() : null);
                rec.setBloodGroup(req.getBloodGroup());
                rec.setComponentCode(req.getComponentCode());
                rec.setUnitsDonated(req.getUnitsRequired());
                rec.setVerifiedByUserId(principal.userId());
                rec.setCertificateCode("CERT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                donationRecordRepo.save(rec);

                donorProfileRepo.findById(donorId).ifPresent(dp -> {
                    dp.setTotalVerifiedDonations(dp.getTotalVerifiedDonations() + 1);
                    donorProfileRepo.save(dp);
                });
            }
        } else {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported clinical action: " + action);
        }

        auditService.record(principal.userId(), "HOSPITAL", "CLINICAL_STATUS_" + action,
                "BLOOD_REQUEST", req.getTrackingCode(), remarks, null, "INFO");
        return ResponseEntity.ok(req);
    }
}

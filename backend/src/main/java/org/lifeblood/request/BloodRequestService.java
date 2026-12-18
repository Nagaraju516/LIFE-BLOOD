package org.lifeblood.request;

import org.lifeblood.audit.AuditService;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class BloodRequestService {

    public static final Set<String> VALID_COMPONENTS = Set.of("WHOLE_BLOOD", "PRBC", "PLATELETS", "PLASMA");
    public static final List<String> ACTIVE_STATUSES = List.of(
            "PENDING_VERIFICATION", "VERIFIED_SEARCHING", "DONOR_RESPONDED", "CROSS_MATCH_IN_PROGRESS"
    );
    public static final Set<String> TERMINAL_STATUSES = Set.of("COMPLETED_VERIFIED", "CANCELLED", "EXPIRED");
    public static final int MAX_SOS_ESCALATION_LEVEL = 3;

    private final RequestRepositories.BloodRequestRepository requestRepo;
    private final RequestRepositories.RequestStatusHistoryRepository historyRepo;
    private final RequestRepositories.EmergencyCaseRepository emergencyCaseRepo;
    private final AuditService auditService;

    public BloodRequestService(
            RequestRepositories.BloodRequestRepository requestRepo,
            RequestRepositories.RequestStatusHistoryRepository historyRepo,
            RequestRepositories.EmergencyCaseRepository emergencyCaseRepo,
            AuditService auditService) {
        this.requestRepo = requestRepo;
        this.historyRepo = historyRepo;
        this.emergencyCaseRepo = emergencyCaseRepo;
        this.auditService = auditService;
    }

    public List<RequestEntities.BloodRequest> detectDuplicates(String bloodGroup, String hospitalName) {
        if (bloodGroup == null || hospitalName == null) return List.of();
        return requestRepo.findByBloodGroupAndHospitalNameIgnoreCaseAndStatusIn(
                bloodGroup.trim().toUpperCase(),
                hospitalName.trim(),
                ACTIVE_STATUSES
        );
    }

    @Transactional
    public RequestEntities.BloodRequest createRequest(
            Long requesterUserId,
            String patientDisplayName,
            String contactPhone,
            String bloodGroup,
            String componentCode,
            int unitsRequired,
            String priority,
            Long hospitalId,
            String hospitalName,
            String city,
            String district,
            String pinCode,
            Double latitude,
            Double longitude,
            Instant requiredBy,
            boolean isSosUnauthenticated,
            boolean allowDuplicate,
            String notes) {

        String comp = (componentCode == null || componentCode.isBlank()) ? "WHOLE_BLOOD" : componentCode.trim().toUpperCase();
        if (!VALID_COMPONENTS.contains(comp)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported blood component: " + comp);
        }

        List<RequestEntities.BloodRequest> dups = detectDuplicates(bloodGroup, hospitalName);
        if (!dups.isEmpty() && !allowDuplicate && !isSosUnauthenticated) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Duplicate active request detected for " + bloodGroup + " at " + hospitalName
                            + " (Tracking: " + dups.get(0).getTrackingCode() + "). Confirm to override.");
        }

        RequestEntities.BloodRequest req = new RequestEntities.BloodRequest();
        req.setTrackingCode("LB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        req.setQrToken("QR-" + UUID.randomUUID());
        req.setRequesterUserId(requesterUserId);
        req.setPatientDisplayName(PrivacyMaskUtils.sanitizeText(patientDisplayName));
        req.setContactPhone(PrivacyMaskUtils.sanitizeText(contactPhone));
        req.setBloodGroup(bloodGroup.trim().toUpperCase());
        req.setComponentCode(comp);
        req.setUnitsRequired(Math.max(1, Math.min(unitsRequired, 20)));
        req.setPriority(priority == null ? "NORMAL" : priority.trim().toUpperCase());
        req.setStatus(isSosUnauthenticated ? "VERIFIED_SEARCHING" : "PENDING_VERIFICATION");
        req.setHospitalId(hospitalId);
        req.setHospitalName(PrivacyMaskUtils.sanitizeText(hospitalName));
        req.setCity(PrivacyMaskUtils.sanitizeText(city));
        req.setDistrict(PrivacyMaskUtils.sanitizeText(district));
        req.setPinCode(PrivacyMaskUtils.sanitizeText(pinCode));
        req.setLatitude(latitude);
        req.setLongitude(longitude);
        req.setRequiredBy(requiredBy != null ? requiredBy : Instant.now().plus(12, ChronoUnit.HOURS));
        req.setSosUnauthenticated(isSosUnauthenticated);
        if (!dups.isEmpty()) {
            req.setDuplicateOfRequestId(dups.get(0).getId());
        }
        req.setNotes(PrivacyMaskUtils.sanitizeText(notes));
        req = requestRepo.save(req);

        recordHistory(req.getId(), null, req.getStatus(), requesterUserId,
                isSosUnauthenticated ? "Emergency SOS created without login" : "Standard blood request created");

        auditService.record(requesterUserId, isSosUnauthenticated ? "PUBLIC_SOS" : "USER",
                "BLOOD_REQUEST_CREATED", "BLOOD_REQUEST", req.getTrackingCode(),
                req.getBloodGroup() + " " + req.getComponentCode() + " at " + req.getHospitalName(), null, "INFO");

        return req;
    }

    @Transactional
    public RequestEntities.BloodRequest transitionStatus(
            Long requestId, String newStatus, Long actorUserId, String remarks) {
        RequestEntities.BloodRequest req = requestRepo.findById(requestId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Blood request not found."));
        String prev = req.getStatus();
        String next = newStatus.trim().toUpperCase();

        // Never allow marking COMPLETED_VERIFIED unless verified or cross-matched workflow completes
        if ("COMPLETED_VERIFIED".equals(next) && "DONOR_RESPONDED".equals(prev) && req.getVerifiedAt() == null && !req.isSosUnauthenticated()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Hospital verification is required before completing a standard request.");
        }

        req.setStatus(next);
        req.setUpdatedAt(Instant.now());
        if ("VERIFIED_SEARCHING".equals(next)) {
            req.setVerifiedByHospitalUserId(actorUserId);
            req.setVerifiedAt(Instant.now());
        } else if ("COMPLETED_VERIFIED".equals(next)) {
            req.setCompletedAt(Instant.now());
        }
        req = requestRepo.save(req);

        recordHistory(req.getId(), prev, next, actorUserId, remarks);
        return req;
    }

    @Transactional
    public RequestEntities.EmergencyCase createSosCase(RequestEntities.BloodRequest req, boolean locationConsent) {
        RequestEntities.EmergencyCase ec = new RequestEntities.EmergencyCase();
        ec.setRequestId(req.getId());
        ec.setSosConfirmationToken(UUID.randomUUID().toString());
        ec.setLocationConsentGranted(locationConsent);
        ec.setEscalationLevel(1);
        return emergencyCaseRepo.save(ec);
    }

    @Transactional
    public RequestEntities.EmergencyCase escalateSosCase(String trackingCode) {
        RequestEntities.BloodRequest req = requestRepo.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SOS tracking code not found."));
        RequestEntities.EmergencyCase ec = emergencyCaseRepo.findByRequestId(req.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Emergency case not found."));

        if (TERMINAL_STATUSES.contains(req.getStatus()) || ec.getClosedAt() != null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot escalate a closed or completed SOS request.");
        }
        if (ec.getEscalationLevel() >= MAX_SOS_ESCALATION_LEVEL) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Maximum SOS escalation level (" + MAX_SOS_ESCALATION_LEVEL + ") reached.");
        }

        int nextLevel = ec.getEscalationLevel() + 1;
        ec.setEscalationLevel(nextLevel);
        ec = emergencyCaseRepo.save(ec);

        recordHistory(req.getId(), req.getStatus(), req.getStatus(), null,
                "Emergency SOS escalated to Level " + nextLevel + " of " + MAX_SOS_ESCALATION_LEVEL);
        auditService.record(null, "PUBLIC_SOS", "SOS_ESCALATED", "BLOOD_REQUEST", req.getTrackingCode(),
                "Escalated to Level " + nextLevel, null, "ALERT");
        return ec;
    }

    public List<RequestEntities.RequestStatusHistory> getTimeline(Long requestId) {
        return historyRepo.findByRequestIdOrderByCreatedAtAsc(requestId);
    }

    private void recordHistory(Long requestId, String prev, String next, Long actorId, String remarks) {
        RequestEntities.RequestStatusHistory h = new RequestEntities.RequestStatusHistory();
        h.setRequestId(requestId);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setChangedByUserId(actorId);
        h.setRemarks(PrivacyMaskUtils.sanitizeText(remarks));
        historyRepo.save(h);
    }
}

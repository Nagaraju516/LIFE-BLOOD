package org.lifeblood.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.lifeblood.notification.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/emergency/sos")
public class EmergencySosController {

    private final BloodRequestService requestService;
    private final SmartDonorMatchingService matchingService;
    private final RequestRepositories.BloodRequestRepository requestRepo;
    private final RequestRepositories.EmergencyCaseRepository emergencyCaseRepo;
    private final NotificationService notificationService;

    public EmergencySosController(
            BloodRequestService requestService,
            SmartDonorMatchingService matchingService,
            RequestRepositories.BloodRequestRepository requestRepo,
            RequestRepositories.EmergencyCaseRepository emergencyCaseRepo,
            NotificationService notificationService) {
        this.requestService = requestService;
        this.matchingService = matchingService;
        this.requestRepo = requestRepo;
        this.emergencyCaseRepo = emergencyCaseRepo;
        this.notificationService = notificationService;
    }

    public record SosCreateDto(
            @NotBlank String bloodGroup,
            String componentCode,
            Integer unitsRequired,
            String priority,
            @NotBlank String hospitalName,
            @NotBlank String city,
            @NotBlank String district,
            @NotBlank String contactPhone,
            String patientDisplayName,
            Double latitude,
            Double longitude,
            boolean locationConsentGranted,
            boolean confirmedEmergency,
            boolean nightRequest
    ) {}

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> createSos(@Valid @RequestBody SosCreateDto dto) {
        if (!dto.confirmedEmergency()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Explicit emergency confirmation is required to prevent accidental SOS alerts.");
        }

        RequestEntities.BloodRequest req = requestService.createRequest(
                null,
                dto.patientDisplayName() != null && !dto.patientDisplayName().isBlank() ? dto.patientDisplayName() : "Emergency Patient",
                dto.contactPhone(),
                dto.bloodGroup(),
                dto.componentCode() != null ? dto.componentCode() : "WHOLE_BLOOD",
                dto.unitsRequired() != null ? dto.unitsRequired() : 1,
                dto.priority() != null ? dto.priority() : "CRITICAL",
                null,
                dto.hospitalName(),
                dto.city(),
                dto.district(),
                null,
                dto.locationConsentGranted() ? dto.latitude() : null,
                dto.locationConsentGranted() ? dto.longitude() : null,
                Instant.now().plus(4, ChronoUnit.HOURS),
                true,
                true,
                "Emergency SOS initiated without login"
        );
        req.setNightRequest(dto.nightRequest());
        req = requestRepo.save(req);

        RequestEntities.EmergencyCase ec = requestService.createSosCase(req, dto.locationConsentGranted());
        List<Map<String, Object>> matches = matchingService.generateMatches(req, true);
        notificationService.broadcastEmergencyAlert(req.getTrackingCode(), req.getBloodGroup(), req.getDistrict(), req.getHospitalName());

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("trackingCode", req.getTrackingCode());
        body.put("qrToken", req.getQrToken());
        body.put("status", req.getStatus());
        body.put("maskedContactPhone", PrivacyMaskUtils.maskPhone(req.getContactPhone()));
        body.put("suggestedMatchCount", matches.size());
        body.put("confirmedHospitalAck", ec.isConfirmedHospitalAck());
        body.put("confirmedDonorCount", ec.getConfirmedDonorCount());
        body.put("honestNotice", "Request recorded and nearby opted-in donors notified in-app. Hospital or ambulance dispatch is shown ONLY when officially confirmed.");
        body.put("disclaimer", SmartDonorMatchingService.COORDINATION_DISCLAIMER);
        return ResponseEntity.ok(body);
    }

    @GetMapping("/{trackingCode}")
    public ResponseEntity<Map<String, Object>> trackPublicSos(@PathVariable String trackingCode) {
        RequestEntities.BloodRequest req = requestRepo.findByTrackingCode(trackingCode.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SOS tracking code not found."));
        RequestEntities.EmergencyCase ec = emergencyCaseRepo.findByRequestId(req.getId()).orElse(null);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("trackingCode", req.getTrackingCode());
        body.put("bloodGroup", req.getBloodGroup());
        body.put("componentCode", req.getComponentCode());
        body.put("hospitalName", req.getHospitalName());
        body.put("district", req.getDistrict());
        body.put("status", req.getStatus());
        body.put("maskedPhone", PrivacyMaskUtils.maskPhone(req.getContactPhone()));
        body.put("escalationLevel", ec != null ? ec.getEscalationLevel() : 1);
        body.put("confirmedHospitalAck", ec != null && ec.isConfirmedHospitalAck());
        body.put("confirmedDonorCount", ec != null ? ec.getConfirmedDonorCount() : 0);
        body.put("timeline", requestService.getTimeline(req.getId()));
        return ResponseEntity.ok(body);
    }

    @PostMapping("/{trackingCode}/escalate")
    @Transactional
    public ResponseEntity<Map<String, Object>> escalate(@PathVariable String trackingCode) {
        RequestEntities.EmergencyCase ec = requestService.escalateSosCase(trackingCode);
        RequestEntities.BloodRequest req = requestRepo.findById(ec.getRequestId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Blood request not found."));
        notificationService.broadcastEmergencyAlert(
                req.getTrackingCode(), req.getBloodGroup(), req.getDistrict(),
                req.getHospitalName() + " (Escalation L" + ec.getEscalationLevel() + ")");
        return ResponseEntity.ok(Map.of(
                "trackingCode", req.getTrackingCode(),
                "escalationLevel", ec.getEscalationLevel(),
                "maxEscalationLevel", BloodRequestService.MAX_SOS_ESCALATION_LEVEL
        ));
    }
}

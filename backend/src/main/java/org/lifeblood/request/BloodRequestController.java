package org.lifeblood.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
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
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/requests")
public class BloodRequestController {

    private final BloodRequestService requestService;
    private final SmartDonorMatchingService matchingService;
    private final RequestRepositories.BloodRequestRepository requestRepo;
    private final RequestRepositories.DonorMatchRepository matchRepo;

    public BloodRequestController(
            BloodRequestService requestService,
            SmartDonorMatchingService matchingService,
            RequestRepositories.BloodRequestRepository requestRepo,
            RequestRepositories.DonorMatchRepository matchRepo) {
        this.requestService = requestService;
        this.matchingService = matchingService;
        this.requestRepo = requestRepo;
        this.matchRepo = matchRepo;
    }

    public record CreateBloodRequestDto(
            @NotBlank String patientDisplayName,
            @NotBlank String contactPhone,
            @NotBlank String bloodGroup,
            String componentCode,
            Integer unitsRequired,
            String priority,
            Long hospitalId,
            @NotBlank String hospitalName,
            @NotBlank String city,
            @NotBlank String district,
            String pinCode,
            Double latitude,
            Double longitude,
            Instant requiredBy,
            boolean nightRequest,
            boolean allowDuplicate,
            String notes
    ) {}

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody CreateBloodRequestDto dto) {
        RequestEntities.BloodRequest created = requestService.createRequest(
                principal.userId(),
                dto.patientDisplayName(),
                dto.contactPhone(),
                dto.bloodGroup(),
                dto.componentCode(),
                dto.unitsRequired() != null ? dto.unitsRequired() : 1,
                dto.priority(),
                dto.hospitalId(),
                dto.hospitalName(),
                dto.city(),
                dto.district(),
                dto.pinCode(),
                dto.latitude(),
                dto.longitude(),
                dto.requiredBy(),
                false,
                dto.allowDuplicate(),
                dto.notes()
        );
        created.setNightRequest(dto.nightRequest());
        created = requestRepo.save(created);
        List<Map<String, Object>> matches = matchingService.generateMatches(created, true);

        return ResponseEntity.ok(Map.of(
                "request", created,
                "suggestedMatches", matches,
                "disclaimer", SmartDonorMatchingService.COORDINATION_DISCLAIMER
        ));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<RequestEntities.BloodRequest>> myRequests(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(requestRepo.findByRequesterUserIdOrderByCreatedAtDesc(principal.userId()));
    }

    @GetMapping("/active")
    public ResponseEntity<List<Map<String, Object>>> activeRequests() {
        return ResponseEntity.ok(requestRepo.findByStatusInOrderByCreatedAtDesc(BloodRequestService.ACTIVE_STATUSES)
                .stream()
                .map(r -> {
                    Map<String, Object> m = new java.util.LinkedHashMap<>();
                    m.put("id", r.getId());
                    m.put("trackingCode", r.getTrackingCode());
                    m.put("bloodGroup", r.getBloodGroup());
                    m.put("componentCode", r.getComponentCode());
                    m.put("unitsRequired", r.getUnitsRequired());
                    m.put("priority", r.getPriority());
                    m.put("status", r.getStatus());
                    m.put("hospitalName", r.getHospitalName());
                    m.put("city", r.getCity());
                    m.put("district", r.getDistrict());
                    m.put("maskedPhone", PrivacyMaskUtils.maskPhone(r.getContactPhone()));
                    m.put("createdAt", r.getCreatedAt());
                    return m;
                })
                .toList());
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<Map<String, Object>> details(@PathVariable Long id) {
        RequestEntities.BloodRequest req = requestRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found."));
        return ResponseEntity.ok(Map.of(
                "request", req,
                "timeline", requestService.getTimeline(id),
                "matches", matchingService.generateMatches(req, false),
                "disclaimer", SmartDonorMatchingService.COORDINATION_DISCLAIMER
        ));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<RequestEntities.BloodRequest> cancel(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        RequestEntities.BloodRequest req = requestRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found."));
        boolean isAdmin = principal.roles().stream().anyMatch(r -> r.equals("ADMIN") || r.equals("SUPER_ADMIN"));
        if (!isAdmin && !principal.userId().equals(req.getRequesterUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the requester or admin can cancel.");
        }
        return ResponseEntity.ok(requestService.transitionStatus(
                id, "CANCELLED", principal.userId(), body != null ? body.get("remarks") : "Cancelled by user"));
    }

    @PostMapping("/matches/{matchId}/respond")
    @PreAuthorize("hasRole('DONOR')")
    @Transactional
    public ResponseEntity<RequestEntities.DonorMatch> donorRespond(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long matchId,
            @RequestBody Map<String, String> body) {
        RequestEntities.DonorMatch match = matchRepo.findById(matchId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Match not found."));
        if (!match.getDonorUserId().equals(principal.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not your match invitation.");
        }
        String resp = body.getOrDefault("response", "ACCEPTED").toUpperCase();
        match.setDonorResponse(resp);
        match.setMatchStatus("ACCEPTED".equals(resp) ? "ACCEPTED" : "DECLINED");
        match.setRespondedAt(Instant.now());
        match = matchRepo.save(match);

        if ("ACCEPTED".equals(resp)) {
            requestService.transitionStatus(match.getRequestId(), "DONOR_RESPONDED",
                    principal.userId(), "Donor accepted coordination (awaiting hospital cross-match & verification)");
        }
        return ResponseEntity.ok(match);
    }
}

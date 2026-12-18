package org.lifeblood.admin;

import org.lifeblood.community.CommunityRepositories;
import org.lifeblood.donor.DonorRepositories;
import org.lifeblood.institution.InstitutionRepositories;
import org.lifeblood.request.BloodRequestService;
import org.lifeblood.request.RequestEntities;
import org.lifeblood.request.RequestRepositories;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ImpactAnalyticsService {

    private final DonorRepositories.DonorProfileRepository donorRepo;
    private final RequestRepositories.BloodRequestRepository requestRepo;
    private final InstitutionRepositories.HospitalRepository hospitalRepo;
    private final InstitutionRepositories.BloodBankRepository bankRepo;
    private final CommunityRepositories.VolunteerRepository volunteerRepo;

    public ImpactAnalyticsService(
            DonorRepositories.DonorProfileRepository donorRepo,
            RequestRepositories.BloodRequestRepository requestRepo,
            InstitutionRepositories.HospitalRepository hospitalRepo,
            InstitutionRepositories.BloodBankRepository bankRepo,
            CommunityRepositories.VolunteerRepository volunteerRepo) {
        this.donorRepo = donorRepo;
        this.requestRepo = requestRepo;
        this.hospitalRepo = hospitalRepo;
        this.bankRepo = bankRepo;
        this.volunteerRepo = volunteerRepo;
    }

    public Map<String, Object> buildVerifiedImpactSummary() {
        List<RequestEntities.BloodRequest> allRequests = requestRepo.findAll();

        long totalRequests = allRequests.size();
        // STRICT RULE: Only count COMPLETED_VERIFIED — never count donor acceptance alone!
        long completedVerified = allRequests.stream().filter(r -> "COMPLETED_VERIFIED".equals(r.getStatus())).count();
        long cancelled = allRequests.stream().filter(r -> "CANCELLED".equals(r.getStatus())).count();
        long pending = allRequests.stream().filter(r -> BloodRequestService.ACTIVE_STATUSES.contains(r.getStatus())).count();

        Map<String, Map<String, Long>> byDistrict = new TreeMap<>();
        Map<String, Long> monthlyCompleted = new TreeMap<>();
        DateTimeFormatter ym = DateTimeFormatter.ofPattern("yyyy-MM").withZone(ZoneOffset.UTC);

        for (RequestEntities.BloodRequest r : allRequests) {
            String d = r.getDistrict() == null || r.getDistrict().isBlank() ? "Unspecified" : r.getDistrict();
            byDistrict.putIfAbsent(d, new LinkedHashMap<>(Map.of("total", 0L, "completedVerified", 0L)));
            byDistrict.get(d).merge("total", 1L, Long::sum);
            if ("COMPLETED_VERIFIED".equals(r.getStatus())) {
                byDistrict.get(d).merge("completedVerified", 1L, Long::sum);
                String monthKey = ym.format(r.getCompletedAt() != null ? r.getCompletedAt() : r.getCreatedAt());
                monthlyCompleted.merge(monthKey, 1L, Long::sum);
            }
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("policy", "NO MONEY - ONLY HUMANITY. BLOOD DONATION IS VOLUNTARY.");
        summary.put("registeredDonors", donorRepo.count());
        summary.put("verifiedDonors", donorRepo.countByDonorVerifiedTrue());
        summary.put("activeDonors", donorRepo.countByAvailabilityStatus("AVAILABLE"));
        summary.put("requestsCreated", totalRequests);
        summary.put("requestsCompletedVerified", completedVerified);
        summary.put("requestsPending", pending);
        summary.put("requestsCancelled", cancelled);
        summary.put("verifiedHospitals", hospitalRepo.countByVerificationStatus("VERIFIED"));
        summary.put("verifiedBloodBanks", bankRepo.countByVerificationStatus("VERIFIED"));
        summary.put("verifiedVolunteers", volunteerRepo.countByVerifiedTrue());
        summary.put("districtStatistics", byDistrict);
        summary.put("monthlyVerifiedCompletions", monthlyCompleted);
        summary.put("verificationNote", "Only hospital-verified COMPLETED_VERIFIED requests are counted as successful donations.");
        return summary;
    }

    @RestController
    @RequestMapping("/api/v1/impact")
    public static class PublicImpactController {
        private final ImpactAnalyticsService service;

        public PublicImpactController(ImpactAnalyticsService service) {
            this.service = service;
        }

        @GetMapping("/public")
        public ResponseEntity<Map<String, Object>> publicImpact() {
            return ResponseEntity.ok(service.buildVerifiedImpactSummary());
        }
    }
}

package org.lifeblood.institution;

import org.lifeblood.donor.DonorProfile;
import org.lifeblood.donor.DonorRepositories;
import org.lifeblood.request.SmartDonorMatchingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/locator")
public class PublicLocatorController {

    private final InstitutionRepositories.HospitalRepository hospitalRepo;
    private final InstitutionRepositories.BloodBankRepository bankRepo;
    private final InstitutionRepositories.BloodInventoryRepository invRepo;
    private final DonorRepositories.DonorProfileRepository donorRepo;

    public PublicLocatorController(
            InstitutionRepositories.HospitalRepository hospitalRepo,
            InstitutionRepositories.BloodBankRepository bankRepo,
            InstitutionRepositories.BloodInventoryRepository invRepo,
            DonorRepositories.DonorProfileRepository donorRepo) {
        this.hospitalRepo = hospitalRepo;
        this.bankRepo = bankRepo;
        this.invRepo = invRepo;
        this.donorRepo = donorRepo;
    }

    @GetMapping("/hospitals")
    public ResponseEntity<List<Map<String, Object>>> verifiedHospitals(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon) {
        String q = query == null ? "" : query.trim().toLowerCase();
        List<Map<String, Object>> list = new ArrayList<>();
        for (InstitutionEntities.Hospital h : hospitalRepo.findByVerificationStatusOrderByNameAsc("VERIFIED")) {
            if (!q.isEmpty() && !(contains(h.getName(), q) || contains(h.getCity(), q)
                    || contains(h.getDistrict(), q) || contains(h.getPinCode(), q))) {
                continue;
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", h.getId());
            item.put("name", h.getName());
            item.put("address", h.getAddress());
            item.put("city", h.getCity());
            item.put("district", h.getDistrict());
            item.put("state", h.getState());
            item.put("pinCode", h.getPinCode());
            item.put("emergencyPhone", h.getEmergencyPhone());
            item.put("government", h.isGovernment());
            item.put("verificationStatus", h.getVerificationStatus());
            item.put("latitude", h.getLatitude());
            item.put("longitude", h.getLongitude());
            item.put("lastUpdatedAt", h.getUpdatedAt());
            if (lat != null && lon != null && h.getLatitude() != null && h.getLongitude() != null) {
                item.put("distanceKm", SmartDonorMatchingService.haversineKm(lat, lon, h.getLatitude(), h.getLongitude()));
            }
            list.add(item);
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/blood-banks")
    public ResponseEntity<List<Map<String, Object>>> verifiedBloodBanks(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon) {
        String q = query == null ? "" : query.trim().toLowerCase();
        List<Map<String, Object>> list = new ArrayList<>();
        for (InstitutionEntities.BloodBank b : bankRepo.findByVerificationStatusOrderByNameAsc("VERIFIED")) {
            if (!q.isEmpty() && !(contains(b.getName(), q) || contains(b.getCity(), q)
                    || contains(b.getDistrict(), q) || contains(b.getPinCode(), q))) {
                continue;
            }
            Map<String, Integer> confirmedStock = new LinkedHashMap<>();
            for (InstitutionEntities.BloodInventory unit : invRepo.findByBloodBankIdOrderByExpiresAtAsc(b.getId())) {
                if ("AVAILABLE".equals(unit.getStatus())) {
                    confirmedStock.merge(unit.getBloodGroup(), unit.getUnitsAvailable(), Integer::sum);
                }
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", b.getId());
            item.put("name", b.getName());
            item.put("city", b.getCity());
            item.put("district", b.getDistrict());
            item.put("pinCode", b.getPinCode());
            item.put("contactPhone", b.getContactPhone());
            item.put("government", b.isGovernment());
            item.put("verificationStatus", b.getVerificationStatus());
            item.put("latitude", b.getLatitude());
            item.put("longitude", b.getLongitude());
            item.put("lastStockConfirmedAt", b.getLastStockConfirmedAt());
            item.put("confirmedAvailableUnits", confirmedStock);
            if (lat != null && lon != null && b.getLatitude() != null && b.getLongitude() != null) {
                item.put("distanceKm", SmartDonorMatchingService.haversineKm(lat, lon, b.getLatitude(), b.getLongitude()));
            }
            list.add(item);
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/verified-donors-summary")
    public ResponseEntity<Map<String, Object>> verifiedDonorSummary() {
        List<DonorProfile> available = donorRepo.findByAvailabilityStatusAndConsentGrantedTrue("AVAILABLE");
        Map<String, Long> byGroup = new LinkedHashMap<>();
        for (DonorProfile d : available) {
            if (d.isDonorVerified()) {
                byGroup.merge(d.getBloodGroup(), 1L, Long::sum);
            }
        }
        return ResponseEntity.ok(Map.of(
                "verifiedAvailableByBloodGroup", byGroup,
                "privacyNote", "Exact donor phone numbers and home addresses are never exposed publicly."
        ));
    }

    private boolean contains(String field, String q) {
        return field != null && field.toLowerCase().contains(q);
    }
}

package org.lifeblood.donor;

import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.auth.User;
import org.lifeblood.auth.UserRepository;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/v1/donors")
public class DonorController {

    private final DonorRepositories.DonorProfileRepository profileRepo;
    private final DonorRepositories.DonorAvailabilityRepository availabilityRepo;
    private final DonorRepositories.DonorBlockRepository blockRepo;
    private final DonorRepositories.DonationAppointmentRepository appointmentRepo;
    private final DonorRepositories.DonationRecordRepository recordRepo;
    private final UserRepository userRepository;
    private final NightAvailabilityService nightService;

    public DonorController(
            DonorRepositories.DonorProfileRepository profileRepo,
            DonorRepositories.DonorAvailabilityRepository availabilityRepo,
            DonorRepositories.DonorBlockRepository blockRepo,
            DonorRepositories.DonationAppointmentRepository appointmentRepo,
            DonorRepositories.DonationRecordRepository recordRepo,
            UserRepository userRepository,
            NightAvailabilityService nightService) {
        this.profileRepo = profileRepo;
        this.availabilityRepo = availabilityRepo;
        this.blockRepo = blockRepo;
        this.appointmentRepo = appointmentRepo;
        this.recordRepo = recordRepo;
        this.userRepository = userRepository;
        this.nightService = nightService;
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> myProfile(@AuthenticationPrincipal AuthPrincipal principal) {
        DonorProfile profile = profileRepo.findById(principal.userId()).orElse(null);
        List<DonorEntities.DonorAvailability> calendar = availabilityRepo.findByDonorUserIdOrderByAvailableDateAsc(principal.userId());
        List<DonorEntities.DonationAppointment> appointments = appointmentRepo.findByDonorUserIdOrderByScheduledAtDesc(principal.userId());
        List<DonorEntities.DonationRecord> history = recordRepo.findByDonorUserIdOrderByDonatedAtDesc(principal.userId());

        String eligibilityReminder = "Medical eligibility can only be determined by qualified healthcare professionals.";
        if (profile != null && profile.getLastDonationDate() != null) {
            long daysSince = ChronoUnit.DAYS.between(profile.getLastDonationDate(), LocalDate.now());
            if (daysSince < 90) {
                eligibilityReminder = "Reminder: Last donation was " + daysSince + " days ago (typical minimum interval is ~90 days; qualified medical staff will assess actual eligibility).";
            } else {
                eligibilityReminder = "Reminder: Over 90 days since last recorded donation. Qualified medical staff will confirm medical eligibility at the center.";
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("profile", profile);
        result.put("calendar", calendar);
        result.put("appointments", appointments);
        result.put("donationHistory", history);
        result.put("eligibilityReminder", eligibilityReminder);
        result.put("achievements", computeAchievements(history.size(), profile != null && profile.isNightAvailabilityEnabled()));
        return ResponseEntity.ok(result);
    }

    @PutMapping("/me")
    @Transactional
    public ResponseEntity<DonorProfile> upsertProfile(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        DonorProfile profile = profileRepo.findById(principal.userId()).orElseGet(() -> {
            DonorProfile p = new DonorProfile();
            p.setUserId(principal.userId());
            p.setReferralCode("LB-" + principal.userId() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase());
            return p;
        });

        if (body.containsKey("bloodGroup")) profile.setBloodGroup(String.valueOf(body.get("bloodGroup")));
        if (body.containsKey("rhFactor")) profile.setRhFactor(String.valueOf(body.get("rhFactor")));
        if (body.containsKey("availabilityStatus")) profile.setAvailabilityStatus(String.valueOf(body.get("availabilityStatus")));
        if (body.containsKey("preferredDonationLocation")) {
            profile.setPreferredDonationLocation(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("preferredDonationLocation"))));
        }
        if (body.containsKey("nightAvailabilityEnabled")) {
            profile.setNightAvailabilityEnabled(Boolean.parseBoolean(String.valueOf(body.get("nightAvailabilityEnabled"))));
        }
        if (body.containsKey("nightStartTime")) profile.setNightStartTime(String.valueOf(body.get("nightStartTime")));
        if (body.containsKey("nightEndTime")) profile.setNightEndTime(String.valueOf(body.get("nightEndTime")));
        if (body.containsKey("consentGranted")) {
            profile.setConsentGranted(Boolean.parseBoolean(String.valueOf(body.get("consentGranted"))));
        }
        if (body.containsKey("hidePhonePublicly")) {
            profile.setHidePhonePublicly(Boolean.parseBoolean(String.valueOf(body.get("hidePhonePublicly"))));
        }
        if (body.get("lastDonationDate") != null && !String.valueOf(body.get("lastDonationDate")).isBlank()) {
            profile.setLastDonationDate(LocalDate.parse(String.valueOf(body.get("lastDonationDate"))));
        }
        if (body.get("temporaryUnavailableUntil") != null && !String.valueOf(body.get("temporaryUnavailableUntil")).isBlank()) {
            profile.setTemporaryUnavailableUntil(LocalDate.parse(String.valueOf(body.get("temporaryUnavailableUntil"))));
        } else if (body.containsKey("temporaryUnavailableUntil")) {
            profile.setTemporaryUnavailableUntil(null);
        }
        profile.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(profileRepo.save(profile));
    }

    @PostMapping("/calendar")
    @Transactional
    public ResponseEntity<DonorEntities.DonorAvailability> setCalendarSlot(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        LocalDate date = LocalDate.parse(String.valueOf(body.get("availableDate")));
        DonorEntities.DonorAvailability slot = availabilityRepo
                .findByDonorUserIdAndAvailableDate(principal.userId(), date)
                .orElseGet(() -> {
                    DonorEntities.DonorAvailability s = new DonorEntities.DonorAvailability();
                    s.setDonorUserId(principal.userId());
                    s.setAvailableDate(date);
                    return s;
                });
        slot.setAvailable(Boolean.parseBoolean(String.valueOf(body.getOrDefault("available", true))));
        slot.setNightSlotEnabled(Boolean.parseBoolean(String.valueOf(body.getOrDefault("nightSlotEnabled", false))));
        if (body.get("customStartTime") != null) slot.setCustomStartTime(String.valueOf(body.get("customStartTime")));
        if (body.get("customEndTime") != null) slot.setCustomEndTime(String.valueOf(body.get("customEndTime")));
        if (body.get("notes") != null) slot.setNotes(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("notes"))));
        return ResponseEntity.ok(availabilityRepo.save(slot));
    }

    @PostMapping("/appointments")
    @Transactional
    public ResponseEntity<DonorEntities.DonationAppointment> bookAppointment(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        DonorEntities.DonationAppointment app = new DonorEntities.DonationAppointment();
        app.setDonorUserId(principal.userId());
        if (body.get("hospitalId") != null) app.setHospitalId(Long.valueOf(String.valueOf(body.get("hospitalId"))));
        if (body.get("bloodBankId") != null) app.setBloodBankId(Long.valueOf(String.valueOf(body.get("bloodBankId"))));
        app.setScheduledAt(Instant.parse(String.valueOf(body.get("scheduledAt"))));
        app.setNotes(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("notes", ""))));
        return ResponseEntity.ok(appointmentRepo.save(app));
    }

    @PostMapping("/block")
    @Transactional
    public ResponseEntity<DonorEntities.DonorBlock> blockOrReportDonor(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        Long targetId = Long.valueOf(String.valueOf(body.get("blockedDonorUserId")));
        if (targetId.equals(principal.userId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot block yourself.");
        }
        DonorEntities.DonorBlock block = new DonorEntities.DonorBlock();
        block.setReporterUserId(principal.userId());
        block.setBlockedDonorUserId(targetId);
        block.setReason(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("reason", "User requested block"))));
        return ResponseEntity.ok(blockRepo.save(block));
    }

    @GetMapping("/night-search")
    public ResponseEntity<List<Map<String, Object>>> searchNightDonors(
            @RequestParam(required = false) String bloodGroup,
            @RequestParam(required = false) String district) {
        Instant now = Instant.now();
        List<DonorProfile> nightDonors = profileRepo.findByNightAvailabilityEnabledTrueAndConsentGrantedTrue();
        List<Map<String, Object>> results = new ArrayList<>();

        for (DonorProfile donor : nightDonors) {
            if (bloodGroup != null && !bloodGroup.isBlank() && !bloodGroup.equalsIgnoreCase(donor.getBloodGroup())) {
                continue;
            }
            User user = userRepository.findById(donor.getUserId()).orElse(null);
            if (user == null) continue;
            if (district != null && !district.isBlank() &&
                    (user.getDistrict() == null || !user.getDistrict().equalsIgnoreCase(district))) {
                continue;
            }
            DonorEntities.DonorAvailability override = availabilityRepo
                    .findByDonorUserIdAndAvailableDate(donor.getUserId(), LocalDate.now())
                    .orElse(null);

            boolean activeNow = nightService.isNightEmergencyEligibleForAlert(donor, user.getTimezone(), now, override);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("donorUserId", donor.getUserId());
            item.put("displayName", user.getFullName());
            item.put("bloodGroup", donor.getBloodGroup());
            item.put("district", user.getDistrict());
            item.put("city", user.getCity());
            item.put("nightWindow", donor.getNightStartTime() + " - " + donor.getNightEndTime());
            item.put("timezone", user.getTimezone());
            item.put("activeRightNow", activeNow);
            item.put("verified", donor.isDonorVerified());
            item.put("medicalDisclaimer", "Availability does not imply medical eligibility.");
            results.add(item);
        }
        return ResponseEntity.ok(results);
    }

    private List<String> computeAchievements(int count, boolean nightEnabled) {
        List<String> badges = new ArrayList<>();
        if (count >= 1) badges.add("First Drop Lifesaver");
        if (count >= 3) badges.add("3x Verified Volunteer Hero");
        if (count >= 5) badges.add("5x Community Pillar");
        if (nightEnabled) badges.add("Night Guardian (11 PM - 7 AM)");
        return badges;
    }
}

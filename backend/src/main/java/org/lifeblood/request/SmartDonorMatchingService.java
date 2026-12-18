package org.lifeblood.request;

import org.lifeblood.auth.User;
import org.lifeblood.auth.UserRepository;
import org.lifeblood.donor.DonorEntities;
import org.lifeblood.donor.DonorProfile;
import org.lifeblood.donor.DonorRepositories;
import org.lifeblood.donor.NightAvailabilityService;
import org.lifeblood.notification.NotificationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

/**
 * Smart Donor Matching Coordination Engine.
 * IMPORTANT: Coordination assistant only. Final medical compatibility and transfusion
 * decisions belong exclusively to qualified medical professionals and licensed blood banks.
 */
@Service
public class SmartDonorMatchingService {

    public static final String COORDINATION_DISCLAIMER =
            "Coordination Assistant Only: Final medical compatibility and transfusion decisions must be made by qualified medical professionals and licensed blood banks.";

    private static final Map<String, Set<String>> COMPATIBLE_RBC_DONORS = Map.of(
            "O_NEG", Set.of("O_NEG"),
            "O_POS", Set.of("O_NEG", "O_POS"),
            "A_NEG", Set.of("O_NEG", "A_NEG"),
            "A_POS", Set.of("O_NEG", "O_POS", "A_NEG", "A_POS"),
            "B_NEG", Set.of("O_NEG", "B_NEG"),
            "B_POS", Set.of("O_NEG", "O_POS", "B_NEG", "B_POS"),
            "AB_NEG", Set.of("O_NEG", "A_NEG", "B_NEG", "AB_NEG"),
            "AB_POS", Set.of("O_NEG", "O_POS", "A_NEG", "A_POS", "B_NEG", "B_POS", "AB_NEG", "AB_POS")
    );

    private final DonorRepositories.DonorProfileRepository donorRepo;
    private final DonorRepositories.DonorAvailabilityRepository availabilityRepo;
    private final DonorRepositories.DonorBlockRepository blockRepo;
    private final UserRepository userRepo;
    private final RequestRepositories.DonorMatchRepository matchRepo;
    private final NightAvailabilityService nightService;
    private final NotificationService notificationService;

    public SmartDonorMatchingService(
            DonorRepositories.DonorProfileRepository donorRepo,
            DonorRepositories.DonorAvailabilityRepository availabilityRepo,
            DonorRepositories.DonorBlockRepository blockRepo,
            UserRepository userRepo,
            RequestRepositories.DonorMatchRepository matchRepo,
            NightAvailabilityService nightService,
            NotificationService notificationService) {
        this.donorRepo = donorRepo;
        this.availabilityRepo = availabilityRepo;
        this.blockRepo = blockRepo;
        this.userRepo = userRepo;
        this.matchRepo = matchRepo;
        this.nightService = nightService;
        this.notificationService = notificationService;
    }

    public boolean isGroupPotentiallyCompatible(String requestedGroup, String donorGroup, String componentCode) {
        if (requestedGroup == null || donorGroup == null) return false;
        String req = requestedGroup.trim().toUpperCase();
        String don = donorGroup.trim().toUpperCase();
        if ("PLASMA".equalsIgnoreCase(componentCode)) {
            return req.equals(don) || don.startsWith("AB_");
        }
        return COMPATIBLE_RBC_DONORS.getOrDefault(req, Set.of(req)).contains(don);
    }

    @Transactional
    public List<Map<String, Object>> generateMatches(RequestEntities.BloodRequest request, boolean notifyMatched) {
        List<DonorProfile> candidates = donorRepo.findByAvailabilityStatusAndConsentGrantedTrue("AVAILABLE");
        Instant now = Instant.now();
        List<Map<String, Object>> ranked = new ArrayList<>();

        for (DonorProfile donor : candidates) {
            if (!isGroupPotentiallyCompatible(request.getBloodGroup(), donor.getBloodGroup(), request.getComponentCode())) {
                continue;
            }
            if (request.getRequesterUserId() != null) {
                if (donor.getUserId().equals(request.getRequesterUserId())) continue;
                if (blockRepo.existsByReporterUserIdAndBlockedDonorUserId(request.getRequesterUserId(), donor.getUserId())) {
                    continue;
                }
            }
            if (donor.getTemporaryUnavailableUntil() != null && !LocalDate.now().isAfter(donor.getTemporaryUnavailableUntil())) {
                continue;
            }

            User donorUser = userRepo.findById(donor.getUserId()).orElse(null);
            if (donorUser == null || !"ACTIVE".equalsIgnoreCase(donorUser.getAccountStatus())) continue;

            // Night window guard: only notify/rank as night-ready if night window is opted in when request is marked night
            DonorEntities.DonorAvailability override = availabilityRepo
                    .findByDonorUserIdAndAvailableDate(donor.getUserId(), LocalDate.now())
                    .orElse(null);
            if (request.isNightRequest() &&
                    !nightService.isNightEmergencyEligibleForAlert(donor, donorUser.getTimezone(), now, override)) {
                continue;
            }

            int score = 40;
            if (donor.getBloodGroup().equalsIgnoreCase(request.getBloodGroup())) score += 25;
            if (donor.isDonorVerified()) score += 15;
            if (request.getDistrict() != null && request.getDistrict().equalsIgnoreCase(donorUser.getDistrict())) score += 15;
            if ("CRITICAL".equalsIgnoreCase(request.getPriority())) score += 5;

            Double distKm = null;
            if (request.getLatitude() != null && request.getLongitude() != null
                    && donor.getLatitude() != null && donor.getLongitude() != null) {
                distKm = haversineKm(request.getLatitude(), request.getLongitude(), donor.getLatitude(), donor.getLongitude());
                if (distKm <= 10.0) score += 10;
            }

            final int finalScore = Math.min(100, score);
            final Double finalDist = distKm;
            RequestEntities.DonorMatch match = matchRepo
                    .findByRequestIdAndDonorUserId(request.getId(), donor.getUserId())
                    .orElseGet(() -> {
                        RequestEntities.DonorMatch m = new RequestEntities.DonorMatch();
                        m.setRequestId(request.getId());
                        m.setDonorUserId(donor.getUserId());
                        return m;
                    });
            match.setMatchScore(finalScore);
            match.setDistanceKm(finalDist);

            if (notifyMatched && "PENDING".equals(match.getNotificationStatus())) {
                match.setMatchStatus("NOTIFIED");
                match.setNotificationStatus("SENT_IN_APP");
                notificationService.notifyUser(
                        donor.getUserId(),
                        "BLOOD_MATCH",
                        "Blood Request Match: " + request.getBloodGroup(),
                        "Hospital " + request.getHospitalName() + " (" + request.getDistrict() + ") needs "
                                + request.getBloodGroup() + " (" + request.getComponentCode() + "). Tracking: " + request.getTrackingCode(),
                        "BLOOD_REQUEST",
                        request.getTrackingCode()
                );
            }
            match = matchRepo.save(match);

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("matchId", match.getId());
            item.put("donorUserId", donor.getUserId());
            item.put("donorDisplayName", donorUser.getFullName());
            item.put("bloodGroup", donor.getBloodGroup());
            item.put("district", donorUser.getDistrict());
            item.put("verified", donor.isDonorVerified());
            item.put("matchScore", match.getMatchScore());
            item.put("distanceKm", match.getDistanceKm());
            item.put("matchStatus", match.getMatchStatus());
            item.put("notificationStatus", match.getNotificationStatus());
            item.put("donorResponse", match.getDonorResponse());
            ranked.add(item);
        }

        ranked.sort((a, b) -> Integer.compare((Integer) b.get("matchScore"), (Integer) a.get("matchScore")));
        return ranked;
    }

    public static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return Math.round(r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10.0) / 10.0;
    }
}

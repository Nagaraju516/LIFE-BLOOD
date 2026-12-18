package org.lifeblood.donor;

import org.springframework.stereotype.Service;
import java.time.*;

@Service
public class NightAvailabilityService {

    public static final LocalTime DEFAULT_NIGHT_START = LocalTime.of(23, 0);
    public static final LocalTime DEFAULT_NIGHT_END = LocalTime.of(7, 0);

    /**
     * Checks whether a given instant falls within a donor's night window in their timezone.
     * Correctly handles midnight-crossing windows (e.g., 23:00 to 07:00) as well as same-day windows.
     */
    public boolean isWithinTimeWindow(Instant instant, String timezoneId, String startStr, String endStr) {
        ZoneId zone;
        try {
            zone = (timezoneId != null && !timezoneId.isBlank()) ? ZoneId.of(timezoneId) : ZoneId.of("Asia/Kolkata");
        } catch (Exception e) {
            zone = ZoneId.of("Asia/Kolkata");
        }

        LocalTime localTime = ZonedDateTime.ofInstant(instant, zone).toLocalTime();
        LocalTime start = parseTimeOrDefault(startStr, DEFAULT_NIGHT_START);
        LocalTime end = parseTimeOrDefault(endStr, DEFAULT_NIGHT_END);

        if (start.equals(end)) {
            return true;
        }
        if (start.isAfter(end)) {
            // Midnight-crossing range: active from start..23:59:59 OR 00:00..end
            return !localTime.isBefore(start) || !localTime.isAfter(end);
        }
        // Same-day range: active from start..end
        return !localTime.isBefore(start) && !localTime.isAfter(end);
    }

    public boolean isNightEmergencyEligibleForAlert(
            DonorProfile donor,
            String donorTimezone,
            Instant referenceInstant,
            DonorEntities.DonorAvailability calendarOverride) {
        if (donor == null || !donor.isConsentGranted() || !donor.isNightAvailabilityEnabled()) {
            return false;
        }
        if ("UNAVAILABLE".equalsIgnoreCase(donor.getAvailabilityStatus())) {
            return false;
        }
        LocalDate donorLocalDate = ZonedDateTime.ofInstant(
                referenceInstant,
                ZoneId.of(donorTimezone != null && !donorTimezone.isBlank() ? donorTimezone : "Asia/Kolkata")
        ).toLocalDate();

        if (donor.getTemporaryUnavailableUntil() != null && !donorLocalDate.isAfter(donor.getTemporaryUnavailableUntil())) {
            return false;
        }
        if (calendarOverride != null && (!calendarOverride.isAvailable() || !calendarOverride.isNightSlotEnabled())) {
            return false;
        }

        String start = (calendarOverride != null && calendarOverride.getCustomStartTime() != null)
                ? calendarOverride.getCustomStartTime()
                : donor.getNightStartTime();
        String end = (calendarOverride != null && calendarOverride.getCustomEndTime() != null)
                ? calendarOverride.getCustomEndTime()
                : donor.getNightEndTime();

        return isWithinTimeWindow(referenceInstant, donorTimezone, start, end);
    }

    private LocalTime parseTimeOrDefault(String raw, LocalTime fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        try {
            return LocalTime.parse(raw.trim());
        } catch (Exception e) {
            return fallback;
        }
    }
}

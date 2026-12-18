package org.lifeblood;

import org.junit.jupiter.api.Test;
import org.lifeblood.donor.DonorEntities;
import org.lifeblood.donor.DonorProfile;
import org.lifeblood.donor.NightAvailabilityService;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class NightAvailabilityTest {

    private final NightAvailabilityService service = new NightAvailabilityService();

    @Test
    void midnightCrossingDefaultWindow11PmTo7AmWorksCorrectly() {
        ZoneId ist = ZoneId.of("Asia/Kolkata");
        var at2259 = ZonedDateTime.of(2026, 12, 15, 22, 59, 0, 0, ist).toInstant();
        var at2300 = ZonedDateTime.of(2026, 12, 15, 23, 0, 0, 0, ist).toInstant();
        var at2359 = ZonedDateTime.of(2026, 12, 15, 23, 59, 59, 0, ist).toInstant();
        var at0000 = ZonedDateTime.of(2026, 12, 16, 0, 0, 0, 0, ist).toInstant();
        var at0330 = ZonedDateTime.of(2026, 12, 16, 3, 30, 0, 0, ist).toInstant();
        var at0700 = ZonedDateTime.of(2026, 12, 16, 7, 0, 0, 0, ist).toInstant();
        var at0701 = ZonedDateTime.of(2026, 12, 16, 7, 1, 0, 0, ist).toInstant();

        assertThat(service.isWithinTimeWindow(at2259, "Asia/Kolkata", "23:00", "07:00")).isFalse();
        assertThat(service.isWithinTimeWindow(at2300, "Asia/Kolkata", "23:00", "07:00")).isTrue();
        assertThat(service.isWithinTimeWindow(at2359, "Asia/Kolkata", "23:00", "07:00")).isTrue();
        assertThat(service.isWithinTimeWindow(at0000, "Asia/Kolkata", "23:00", "07:00")).isTrue();
        assertThat(service.isWithinTimeWindow(at0330, "Asia/Kolkata", "23:00", "07:00")).isTrue();
        assertThat(service.isWithinTimeWindow(at0700, "Asia/Kolkata", "23:00", "07:00")).isTrue();
        assertThat(service.isWithinTimeWindow(at0701, "Asia/Kolkata", "23:00", "07:00")).isFalse();
    }

    @Test
    void onlyExplicitlyOptedInDonorsAreNotifiedForNightAlerts() {
        ZoneId ist = ZoneId.of("Asia/Kolkata");
        var at0130 = ZonedDateTime.of(2026, 12, 16, 1, 30, 0, 0, ist).toInstant();

        DonorProfile optedOut = new DonorProfile();
        optedOut.setConsentGranted(true);
        optedOut.setNightAvailabilityEnabled(false);
        assertThat(service.isNightEmergencyEligibleForAlert(optedOut, "Asia/Kolkata", at0130, null)).isFalse();

        DonorProfile optedIn = new DonorProfile();
        optedIn.setConsentGranted(true);
        optedIn.setNightAvailabilityEnabled(true);
        optedIn.setAvailabilityStatus("AVAILABLE");
        optedIn.setNightStartTime("23:00");
        optedIn.setNightEndTime("07:00");
        assertThat(service.isNightEmergencyEligibleForAlert(optedIn, "Asia/Kolkata", at0130, null)).isTrue();

        // Calendar override marking date unavailable blocks night alert
        DonorEntities.DonorAvailability override = new DonorEntities.DonorAvailability();
        override.setAvailableDate(LocalDate.of(2026, 12, 16));
        override.setAvailable(false);
        override.setNightSlotEnabled(false);
        assertThat(service.isNightEmergencyEligibleForAlert(optedIn, "Asia/Kolkata", at0130, override)).isFalse();
    }
}

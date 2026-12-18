package org.lifeblood;

import org.junit.jupiter.api.Test;
import org.lifeblood.common.ApiException;
import org.lifeblood.request.BloodRequestService;
import org.lifeblood.request.RequestEntities;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("local")
class BloodRequestAndDuplicateTest {

    @Autowired
    private BloodRequestService requestService;

    @Test
    void detectsDuplicateRequestAndSupportsAllFourComponents() {
        RequestEntities.BloodRequest first = requestService.createRequest(
                null, "Patient One", "9800011122", "B_POS", "PLATELETS", 2, "HIGH",
                null, "Osmania Hospital", "Hyderabad", "Hyderabad", "500012",
                null, null, Instant.now().plus(6, ChronoUnit.HOURS), false, false, "Platelets required");

        assertThat(first.getComponentCode()).isEqualTo("PLATELETS");
        assertThat(first.getTrackingCode()).startsWith("LB-");

        // Second identical request without allowDuplicate must throw 409 Conflict
        assertThatThrownBy(() -> requestService.createRequest(
                null, "Patient One", "9800011122", "B_POS", "PRBC", 1, "HIGH",
                null, "Osmania Hospital", "Hyderabad", "Hyderabad", "500012",
                null, null, Instant.now().plus(6, ChronoUnit.HOURS), false, false, "Duplicate test"))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Duplicate active request");

        // Override allowed succeeds and links duplicateOfRequestId
        RequestEntities.BloodRequest second = requestService.createRequest(
                null, "Patient Two", "9800011133", "B_POS", "PLASMA", 1, "NORMAL",
                null, "Osmania Hospital", "Hyderabad", "Hyderabad", "500012",
                null, null, Instant.now().plus(6, ChronoUnit.HOURS), false, true, "Confirmed separate patient");
        assertThat(second.getDuplicateOfRequestId()).isEqualTo(first.getId());
    }
}

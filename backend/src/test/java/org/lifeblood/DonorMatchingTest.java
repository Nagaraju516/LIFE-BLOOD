package org.lifeblood;

import org.junit.jupiter.api.Test;
import org.lifeblood.request.SmartDonorMatchingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("local")
class DonorMatchingTest {

    @Autowired
    private SmartDonorMatchingService matchingService;

    @Test
    void compatibilityAndHaversineDistanceWorkAccurately() {
        assertThat(matchingService.isGroupPotentiallyCompatible("A_POS", "O_NEG", "WHOLE_BLOOD")).isTrue();
        assertThat(matchingService.isGroupPotentiallyCompatible("O_NEG", "AB_POS", "WHOLE_BLOOD")).isFalse();
        assertThat(matchingService.isGroupPotentiallyCompatible("O_POS", "AB_POS", "PLASMA")).isTrue();

        double dist = SmartDonorMatchingService.haversineKm(17.3850, 78.4867, 17.4241, 78.5036);
        assertThat(dist).isBetween(3.0, 6.0);
        assertThat(SmartDonorMatchingService.COORDINATION_DISCLAIMER)
                .contains("qualified medical professionals");
    }
}

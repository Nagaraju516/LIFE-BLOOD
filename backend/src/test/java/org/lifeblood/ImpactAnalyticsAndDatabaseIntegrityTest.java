package org.lifeblood;

import org.junit.jupiter.api.Test;
import org.lifeblood.admin.ImpactAnalyticsService;
import org.lifeblood.request.BloodRequestService;
import org.lifeblood.request.RequestEntities;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("local")
class ImpactAnalyticsAndDatabaseIntegrityTest {

    @Autowired
    private ImpactAnalyticsService impactService;

    @Autowired
    private BloodRequestService requestService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void databaseHasAllCoreTablesAndZeroMoneyTables() {
        List<String> tableNames = jdbcTemplate.queryForList(
                "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE LOWER(TABLE_SCHEMA) = 'public'", String.class)
                .stream()
                .map(String::toLowerCase)
                .toList();

        assertThat(tableNames).contains(
                "users", "roles", "languages", "donor_profiles", "blood_requests",
                "hospitals", "blood_banks", "blood_inventory", "audit_logs", "feedback", "complaints");

        // Zero Money Policy Enforcement at Schema Level
        assertThat(tableNames).noneMatch(name ->
                name.contains("payment") || name.contains("wallet") || name.contains("invoice")
                        || name.contains("billing") || name.contains("upi") || name.contains("transaction"));
    }

    @Test
    void donorAcceptanceDoesNotCountAsCompletedDonation() {
        long beforeCompleted = ((Number) impactService.buildVerifiedImpactSummary().get("requestsCompletedVerified")).longValue();

        RequestEntities.BloodRequest req = requestService.createRequest(
                null, "Impact Test Patient", "9800099988", "A_POS", "WHOLE_BLOOD", 1, "NORMAL",
                null, "District Hospital", "Warangal", "Warangal", "506002",
                null, null, Instant.now().plus(8, ChronoUnit.HOURS), false, true, "Impact test");

        requestService.transitionStatus(req.getId(), "DONOR_RESPONDED", 4L, "Donor accepted");
        long afterDonorAccept = ((Number) impactService.buildVerifiedImpactSummary().get("requestsCompletedVerified")).longValue();
        assertThat(afterDonorAccept).isEqualTo(beforeCompleted);

        requestService.transitionStatus(req.getId(), "VERIFIED_SEARCHING", 2L, "Hospital verified");
        requestService.transitionStatus(req.getId(), "COMPLETED_VERIFIED", 2L, "Hospital verified transfusion completion");
        Map<String, Object> summary = impactService.buildVerifiedImpactSummary();
        long afterVerifiedComplete = ((Number) summary.get("requestsCompletedVerified")).longValue();
        assertThat(afterVerifiedComplete).isEqualTo(beforeCompleted + 1);
    }
}

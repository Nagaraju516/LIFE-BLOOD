package org.lifeblood.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Exposes LIFE BLOOD's non-commercial Zero Money charter and runtime capability metadata.
 */
@RestController
@RequestMapping("/api/v1/policy")
public class PolicyController {

    private final JdbcTemplate jdbc;
    private final String zeroMoneyBanner;
    private final String smsProvider;

    public PolicyController(
            JdbcTemplate jdbc,
            @Value("${lifeblood.policy.zero-money:NO MONEY - ONLY HUMANITY. BLOOD DONATION IS VOLUNTARY.}") String zeroMoneyBanner,
            @Value("${lifeblood.notifications.sms-provider:local_console_log}") String smsProvider) {
        this.jdbc = jdbc;
        this.zeroMoneyBanner = zeroMoneyBanner;
        this.smsProvider = smsProvider;
    }

    @GetMapping("/charter")
    public ResponseEntity<Map<String, Object>> charter() {
        Integer activeLangs = jdbc.queryForObject(
                "SELECT COUNT(*) FROM languages WHERE is_active = TRUE", Integer.class);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("application", "LIFE BLOOD");
        body.put("motto", "One Drop Can Save a Life");
        body.put("zeroMoneyPolicy", true);
        body.put("policyBanner", zeroMoneyBanner);
        body.put("zeroMandatoryApiKeys", true);
        body.put("supportedLanguagesCount", activeLangs != null ? activeLangs : 0);
        body.put("smsProviderMode", smsProvider);
        return ResponseEntity.ok(body);
    }
}

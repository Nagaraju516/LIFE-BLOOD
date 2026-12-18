package org.lifeblood;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.lifeblood.audit.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class AuditImmutabilityAndRateLimitTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AuditService auditService;

    @Test
    void failedLoginsTriggerLockoutAndImmutableAuditAlert() throws Exception {
        // Sign up a fresh user for lockout test
        mockMvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Lockout Test User",
                                  "phone": "9666655500",
                                  "password": "ValidPassword!1",
                                  "roleCode": "SEEKER",
                                  "consentGranted": true
                                }
                                """))
                .andExpect(status().isOk());

        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"identifier\":\"9666655500\",\"password\":\"WrongPassword!\"}"))
                    .andExpect(status().isUnauthorized());
        }

        // 6th attempt must be locked (423)
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"9666655500\",\"password\":\"ValidPassword!1\"}"))
                .andExpect(status().isLocked());

        assertThat(auditService.securityAlerts())
                .anyMatch(a -> "SUSPICIOUS_LOGIN_LOCKOUT".equals(a.getAction()));

        // No DELETE endpoint exists for audit logs even for Super Admin
        MvcResult adminLogin = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"9000000001\",\"password\":\"AdminPass!123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString()).get("accessToken").asText();

        mockMvc.perform(delete("/api/v1/admin/audit-logs/1")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().is4xxClientError());
    }
}

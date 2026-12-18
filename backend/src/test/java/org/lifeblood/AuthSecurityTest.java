package org.lifeblood;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class AuthSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void signupBlocksSelfAssignmentOfAdminRole() throws Exception {
        String body = """
                {
                  "fullName": "Unauthorized Admin Attempt",
                  "phone": "9888877701",
                  "password": "StrongPassword!1",
                  "roleCode": "ADMIN",
                  "consentGranted": true
                }
                """;
        mockMvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden());
    }

    @Test
    void signupLoginAndRolePermissionsWorkAndMaskPrivacy() throws Exception {
        String signupBody = """
                {
                  "fullName": "Test Donor",
                  "phone": "9888877702",
                  "email": "donor988@lifeblood.test",
                  "password": "StrongPassword!1",
                  "roleCode": "DONOR",
                  "languageCode": "te",
                  "appMode": "EASY",
                  "district": "Hyderabad",
                  "city": "Hyderabad",
                  "consentGranted": true
                }
                """;
        MvcResult signupRes = mockMvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(signupBody))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(signupRes.getResponse().getContentAsString());
        String token = json.get("accessToken").asText();
        assertThat(json.get("user").get("maskedPhone").asText()).doesNotContain("988887");
        assertThat(json.get("preferences").get("languageCode").asText()).isEqualTo("te");

        // Donor cannot access admin endpoints
        mockMvc.perform(get("/api/v1/admin/overview")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // Donor can access donor profile endpoint
        mockMvc.perform(get("/api/v1/donors/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void privacyMaskUtilsMasksSensitiveValues() {
        assertThat(PrivacyMaskUtils.maskPhone("9876543210")).isEqualTo("******3210");
        assertThat(PrivacyMaskUtils.maskEmail("nagaraju@example.org")).isEqualTo("na***@example.org");
        assertThat(PrivacyMaskUtils.sanitizeText("<script>alert(1)</script>")).doesNotContain("<script>");
    }
}

package org.lifeblood;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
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
class FeedbackCommunityAuditTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void feedbackModerationAndDisasterDisclaimerWork() throws Exception {
        // Anonymous feedback submission succeeds
        MvcResult fbRes = mockMvc.perform(post("/api/v1/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "category": "APP_EXPERIENCE",
                                  "rating": 5,
                                  "message": "Easy Mode audio in Telugu helped my father.",
                                  "anonymous": true
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        long fbId = objectMapper.readTree(fbRes.getResponse().getContentAsString()).get("id").asLong();

        // Admin logs in and moderates feedback
        MvcResult loginRes = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"9000000001\",\"password\":\"AdminPass!123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("accessToken").asText();

        MvcResult modRes = mockMvc.perform(post("/api/v1/admin/feedback/" + fbId + "/moderate")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESOLVED\",\"adminReply\":\"Thank you!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(objectMapper.readTree(modRes.getResponse().getContentAsString()).get("status").asText()).isEqualTo("RESOLVED");

        // Disaster endpoint carries explicit non-replacement disclaimer
        MvcResult disRes = mockMvc.perform(get("/api/v1/disasters/public"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode disJson = objectMapper.readTree(disRes.getResponse().getContentAsString());
        assertThat(disJson.get("officialDisclaimer").asText()).contains("does NOT replace official government");
    }
}

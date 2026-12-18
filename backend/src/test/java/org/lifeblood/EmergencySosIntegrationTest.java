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
class EmergencySosIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void emergencySosRequiresConfirmationAndMasksPhoneWithoutLogin() throws Exception {
        // Unconfirmed accidental press must be rejected
        String unconfirmed = """
                {
                  "bloodGroup": "O_POS",
                  "hospitalName": "NIMS Hospital",
                  "city": "Hyderabad",
                  "district": "Hyderabad",
                  "contactPhone": "9911223344",
                  "confirmedEmergency": false
                }
                """;
        mockMvc.perform(post("/api/v1/emergency/sos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(unconfirmed))
                .andExpect(status().isBadRequest());

        // Confirmed SOS without login succeeds and masks phone
        String confirmed = """
                {
                  "bloodGroup": "O_POS",
                  "componentCode": "WHOLE_BLOOD",
                  "hospitalName": "NIMS Hospital",
                  "city": "Hyderabad",
                  "district": "Hyderabad",
                  "contactPhone": "9911223344",
                  "confirmedEmergency": true,
                  "locationConsentGranted": false
                }
                """;
        MvcResult res = mockMvc.perform(post("/api/v1/emergency/sos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(confirmed))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        String trackingCode = json.get("trackingCode").asText();
        assertThat(json.get("maskedContactPhone").asText()).isEqualTo("******3344");
        assertThat(json.get("confirmedHospitalAck").asBoolean()).isFalse();

        // Public tracking endpoint returns timeline and masked phone
        mockMvc.perform(get("/api/v1/emergency/sos/" + trackingCode))
                .andExpect(status().isOk());

        // Escalation succeeds up to level 3, records timeline, and blocks level 4
        MvcResult esc2 = mockMvc.perform(post("/api/v1/emergency/sos/" + trackingCode + "/escalate"))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(objectMapper.readTree(esc2.getResponse().getContentAsString()).get("escalationLevel").asInt()).isEqualTo(2);

        MvcResult esc3 = mockMvc.perform(post("/api/v1/emergency/sos/" + trackingCode + "/escalate"))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(objectMapper.readTree(esc3.getResponse().getContentAsString()).get("escalationLevel").asInt()).isEqualTo(3);

        mockMvc.perform(post("/api/v1/emergency/sos/" + trackingCode + "/escalate"))
                .andExpect(status().isBadRequest());

        MvcResult trackedAfter = mockMvc.perform(get("/api/v1/emergency/sos/" + trackingCode))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode trackedJson = objectMapper.readTree(trackedAfter.getResponse().getContentAsString());
        assertThat(trackedJson.get("escalationLevel").asInt()).isEqualTo(3);
        assertThat(trackedJson.get("timeline").toString()).contains("escalated to Level 3");
    }
}

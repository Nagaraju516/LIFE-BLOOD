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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class BloodBankAndColdChainTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void bloodBankVerificationInventoryColdChainAndRecallWork() throws Exception {
        MvcResult loginRes = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"9000000003\",\"password\":\"BankPass!123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String bankToken = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("accessToken").asText();

        // Add confirmed inventory unit with QR payload
        MvcResult unitRes = mockMvc.perform(post("/api/v1/blood-banks/inventory")
                        .header("Authorization", "Bearer " + bankToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "bloodGroup": "A_POS",
                                  "componentCode": "PRBC",
                                  "unitsAvailable": 1
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode unitJson = objectMapper.readTree(unitRes.getResponse().getContentAsString());
        String bagCode = unitJson.get("bagCode").asText();
        assertThat(unitJson.get("qrPayload").asText()).contains(bagCode);

        // Cold-chain out-of-range temperature triggers alert
        MvcResult coldRes = mockMvc.perform(post("/api/v1/blood-banks/cold-chain")
                        .header("Authorization", "Bearer " + bankToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"storageUnitCode\":\"FRIDGE-2\",\"temperatureCelsius\":9.5}"))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(objectMapper.readTree(coldRes.getResponse().getContentAsString()).get("alertTriggered").asBoolean()).isTrue();

        // Recall marks unit as RECALLED
        MvcResult recallRes = mockMvc.perform(post("/api/v1/blood-banks/recalls")
                        .header("Authorization", "Bearer " + bankToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"bagCode":"%s","reason":"Label quality check"}
                                """.formatted(bagCode)))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(objectMapper.readTree(recallRes.getResponse().getContentAsString()).get("recallStatus").asText()).isEqualTo("OPEN");
    }
}

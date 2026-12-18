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
class HospitalVerificationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String identifier, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"identifier":"%s","password":"%s"}
                                """.formatted(identifier, password)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void hospitalVerificationAndClinicalCompletionWorkflowWorks() throws Exception {
        String seekerToken = loginAndGetToken("9000000005", "SeekerPass!123");
        String hospToken = loginAndGetToken("9000000002", "HospPass!123");
        String adminToken = loginAndGetToken("9000000001", "AdminPass!123");

        // Seeker creates a request
        MvcResult reqRes = mockMvc.perform(post("/api/v1/requests")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "patientDisplayName": "Test Patient",
                                  "contactPhone": "9000000005",
                                  "bloodGroup": "O_POS",
                                  "componentCode": "WHOLE_BLOOD",
                                  "unitsRequired": 1,
                                  "priority": "HIGH",
                                  "hospitalName": "[DEMO] Gandhi Government General Hospital",
                                  "city": "Hyderabad",
                                  "district": "Hyderabad",
                                  "allowDuplicate": true
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        long reqId = objectMapper.readTree(reqRes.getResponse().getContentAsString()).get("request").get("id").asLong();

        // Seeker cannot update clinical status (RBAC enforced)
        mockMvc.perform(post("/api/v1/hospitals/requests/" + reqId + "/clinical-status")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"APPROVE\"}"))
                .andExpect(status().isForbidden());

        // Verified hospital approves and completes transfusion
        mockMvc.perform(post("/api/v1/hospitals/requests/" + reqId + "/clinical-status")
                        .header("Authorization", "Bearer " + hospToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"APPROVE\",\"remarks\":\"Prescription verified\"}"))
                .andExpect(status().isOk());

        MvcResult completeRes = mockMvc.perform(post("/api/v1/hospitals/requests/" + reqId + "/clinical-status")
                        .header("Authorization", "Bearer " + hospToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"COMPLETE_TRANSFUSION\",\"remarks\":\"Transfusion completed\"}"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode completedJson = objectMapper.readTree(completeRes.getResponse().getContentAsString());
        assertThat(completedJson.get("status").asText()).isEqualTo("COMPLETED_VERIFIED");

        // Register a new hospital -> starts PENDING_VERIFICATION -> admin verifies
        MvcResult newHospRes = mockMvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "New Clinic Staff",
                                  "phone": "9777711100",
                                  "password": "ClinicPass!123",
                                  "roleCode": "HOSPITAL",
                                  "consentGranted": true
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String newHospToken = objectMapper.readTree(newHospRes.getResponse().getContentAsString()).get("accessToken").asText();

        MvcResult regHospRes = mockMvc.perform(post("/api/v1/hospitals/register")
                        .header("Authorization", "Bearer " + newHospToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Rural Care Hospital",
                                  "registrationNumber": "REG-RURAL-999",
                                  "address": "Main Rd",
                                  "city": "Nalgonda",
                                  "district": "Nalgonda",
                                  "pinCode": "508001",
                                  "emergencyPhone": "08682-222111"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        long newHospId = objectMapper.readTree(regHospRes.getResponse().getContentAsString()).get("id").asLong();

        // Admin verifies hospital
        mockMvc.perform(post("/api/v1/admin/hospitals/" + newHospId + "/verify")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"VERIFIED\"}"))
                .andExpect(status().isOk());
    }
}

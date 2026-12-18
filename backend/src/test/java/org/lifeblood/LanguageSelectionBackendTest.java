package org.lifeblood;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class LanguageSelectionBackendTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void languagesEndpointReturns12LanguagesWithUrduRtlAndVerifiedLocator() throws Exception {
        mockMvc.perform(get("/api/v1/languages"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(12)))
                .andExpect(jsonPath("$[0].code").value("te"))
                .andExpect(jsonPath("$[11].direction").value("RTL"));

        mockMvc.perform(get("/api/v1/locator/hospitals").param("query", "Hyderabad"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].verificationStatus").value("VERIFIED"));

        mockMvc.perform(get("/api/v1/awareness/hub"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.helplines").isArray());
    }
}

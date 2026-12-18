package org.lifeblood;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class DocumentAndPrivacyTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String login(String id, String pw) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"" + id + "\",\"password\":\"" + pw + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void documentUploadRejectsInvalidMimeAndEnforcesDownloadAuthorization() throws Exception {
        String seekerToken = login("9000000005", "SeekerPass!123");
        String donorToken = login("9000000004", "DonorPass!123");
        String hospToken = login("9000000002", "HospPass!123");

        // Reject executable/script mime type
        MockMultipartFile badFile = new MockMultipartFile(
                "file", "evil.exe", "application/octet-stream", "MZ".getBytes());
        mockMvc.perform(multipart("/api/v1/documents")
                        .file(badFile)
                        .param("documentType", "PRESCRIPTION")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isBadRequest());

        // Accept valid PDF
        MockMultipartFile validPdf = new MockMultipartFile(
                "file", "prescription.pdf", "application/pdf", "%PDF-1.4 test".getBytes());
        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/documents")
                        .file(validPdf)
                        .param("documentType", "PRESCRIPTION")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andReturn();
        long docId = objectMapper.readTree(uploadRes.getResponse().getContentAsString()).get("id").asLong();

        // Unrelated donor cannot download someone else's medical prescription
        mockMvc.perform(get("/api/v1/documents/" + docId + "/download")
                        .header("Authorization", "Bearer " + donorToken))
                .andExpect(status().isForbidden());

        // Owner and verified hospital CAN download & verify
        mockMvc.perform(get("/api/v1/documents/" + docId + "/download")
                        .header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/documents/" + docId + "/verify")
                        .header("Authorization", "Bearer " + hospToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"VERIFIED\"}"))
                .andExpect(status().isOk());
    }
}

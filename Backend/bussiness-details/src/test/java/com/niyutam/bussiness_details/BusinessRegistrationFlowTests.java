package com.niyutam.bussiness_details;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@ActiveProfiles("test")
class BusinessRegistrationFlowTests {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
            .apply(springSecurity())
            .build();
    }

    @Test
    void fullRegistrationAndAdminVerificationLifecycle() throws Exception {
        // 1. Unauthenticated access must return 401
        mockMvc.perform(get("/api/business/details"))
            .andExpect(status().isUnauthorized());

        // 2. Register primary business user
        String registerPayload = """
            {
              "fullName": "Aarav Mehta",
              "email": "aarav@courtyardhouse.in",
              "password": "Password@123"
            }
            """;
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("BUSINESS_USER"))
            .andReturn();
        String userToken = extractToken(regResult);

        // 3. Invalid login must return 401
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"aarav@courtyardhouse.in\",\"password\":\"WrongPass\"}"))
            .andExpect(status().isUnauthorized());

        // 4. Save Profile (About you)
        mockMvc.perform(put("/api/business/profile")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "firstName": "Aarav",
                      "lastName": "Mehta",
                      "email": "aarav@courtyardhouse.in",
                      "phoneNumber": "+91 9876543210",
                      "jobTitle": "Managing Director",
                      "country": "India",
                      "streetAddress": "14 Residency Road",
                      "city": "Bengaluru",
                      "postalCode": "560025",
                      "saveAsDraft": false
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.firstName").value("Aarav"));

        // 5. Save Business Details (Draft first, then Complete)
        mockMvc.perform(put("/api/business/details")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "country": "India",
                      "registrationNumber": "",
                      "issuingAuthority": "",
                      "saveAsDraft": true
                    }
                    """))
            .andExpect(status().isOk());

        mockMvc.perform(put("/api/business/details")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "country": "India",
                      "registrationNumber": "U55101KA2021PTC145678",
                      "issuingAuthority": "Ministry of Corporate Affairs",
                      "saveAsDraft": false
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.registrationNumber").value("U55101KA2021PTC145678"));

        // 6. Save Business Ownership
        mockMvc.perform(put("/api/business/ownership")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "legalEntityName": "Courtyard Heritage Houses Pvt Ltd",
                      "entityType": "Private Limited Company (Pvt Ltd)",
                      "ownershipStructure": "Single Founder / Sole Owner (100%)",
                      "taxIdentificationNumber": "AABCC1234D",
                      "beneficialOwners": [
                        {
                          "fullName": "Aarav Mehta",
                          "roleOrTitle": "Director",
                          "ownershipPercentage": 100.00,
                          "email": "aarav@courtyardhouse.in"
                        }
                      ],
                      "saveAsDraft": false
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.beneficialOwners", hasSize(1)));

        // 7. Save Business Representative
        mockMvc.perform(put("/api/business/representative")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "sameAsProfile": true,
                      "fullName": "Aarav Mehta",
                      "email": "aarav@courtyardhouse.in",
                      "phoneNumber": "+91 9876543210",
                      "identityDocumentType": "Passport",
                      "identityDocumentNumber": "Z9988776",
                      "saveAsDraft": false
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.identityDocumentNumber").value("Z9988776"));

        // 8. Add Business Location
        mockMvc.perform(post("/api/business/locations")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "locationName": "Bengaluru HQ",
                      "locationType": "HEADQUARTERS",
                      "country": "India",
                      "stateProvince": "Karnataka",
                      "city": "Bengaluru",
                      "streetAddress": "14 Residency Road",
                      "postalCode": "560025",
                      "primaryLocation": true
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.locationName").value("Bengaluru HQ"));

        // 9. Reject disallowed file extension, then upload valid PDF
        MockMultipartFile invalidFile = new MockMultipartFile(
            "file", "malware.exe", "application/octet-stream", "bad".getBytes()
        );
        mockMvc.perform(multipart("/api/documents/upload")
                .file(invalidFile)
                .param("category", "REGISTRATION_CERTIFICATE")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isBadRequest());

        MockMultipartFile validPdf = new MockMultipartFile(
            "file", "incorporation.pdf", "application/pdf", "%PDF-1.4 test".getBytes()
        );
        MvcResult docResult = mockMvc.perform(multipart("/api/documents/upload")
                .file(validPdf)
                .param("category", "REGISTRATION_CERTIFICATE")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.originalFilename").value("incorporation.pdf"))
            .andReturn();
        long docId = objectMapper.readTree(docResult.getResponse().getContentAsString()).get("id").asLong();

        // 10. Multi-user data isolation check
        MvcResult user2Result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"fullName\":\"Other User\",\"email\":\"other@test.in\",\"password\":\"Password@123\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        String user2Token = extractToken(user2Result);

        mockMvc.perform(get("/api/business/details")
                .header("Authorization", "Bearer " + user2Token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.registrationNumber").value(""));

        mockMvc.perform(get("/api/documents/" + docId + "/download")
                .header("Authorization", "Bearer " + user2Token))
            .andExpect(status().isForbidden());

        // 11. Business user cannot access admin endpoint
        mockMvc.perform(get("/api/admin/applications")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isForbidden());

        // 12. Submit application
        MvcResult submitResult = mockMvc.perform(post("/api/verification/submit")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"termsAccepted\":true,\"declarationName\":\"Aarav Mehta\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.verification.status").value("SUBMITTED"))
            .andReturn();
        long applicationId = objectMapper.readTree(submitResult.getResponse().getContentAsString())
            .get("verification").get("applicationId").asLong();

        // 13. Admin login and verification flow
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@niyutam.local\",\"password\":\"Admin@12345\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.user.role").value("ADMIN"))
            .andReturn();
        String adminToken = extractToken(adminLogin);

        mockMvc.perform(get("/api/admin/applications?status=SUBMITTED")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(1))));

        // Admin can download user's document
        mockMvc.perform(get("/api/documents/" + docId + "/download")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());

        // Admin rejects without remarks -> 400
        mockMvc.perform(post("/api/admin/applications/" + applicationId + "/reject")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"remarks\":\"\"}"))
            .andExpect(status().isBadRequest());

        // Admin marks under review and approves
        mockMvc.perform(post("/api/admin/applications/" + applicationId + "/review")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.verification.status").value("UNDER_REVIEW"));

        mockMvc.perform(post("/api/admin/applications/" + applicationId + "/approve")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"remarks\":\"All documents verified.\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.verification.status").value("APPROVED"))
            .andExpect(jsonPath("$.history", hasSize(greaterThanOrEqualTo(4))));
    }

    private String extractToken(MvcResult result) throws Exception {
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("token").asText();
    }
}

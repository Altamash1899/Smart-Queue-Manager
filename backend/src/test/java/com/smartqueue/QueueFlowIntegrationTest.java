package com.smartqueue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end integration test that boots the full Spring context against an
 * in-memory H2 database (MySQL compatibility mode) and exercises the complete
 * queue lifecycle plus the security rules. Uses the seeded admin and services
 * from DataInitializer.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class QueueFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private String registerUser(String name, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", name,
                                "email", email,
                                "password", "password123",
                                "phone", "1234567890"))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private ResultActions createToken(String userToken, long serviceId) throws Exception {
        return mockMvc.perform(post("/api/tokens")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"serviceId\":" + serviceId + "}"))
                .andExpect(status().isCreated());
    }

    private long myTokenId(String userToken) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/tokens/my")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    // ------------------------------------------------------------------
    // Tests
    // ------------------------------------------------------------------

    @Test
    void registration_login_andDuplicateEmail() throws Exception {
        registerUser("Alice", "alice@test.com");

        // Duplicate email is rejected with 409
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Alice Again",
                                "email", "alice@test.com",
                                "password", "password123",
                                "phone", "1234567890"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email is already registered"));

        // Login works with correct credentials
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"alice@test.com\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("USER"));

        // Invalid login is rejected with 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"alice@test.com\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    void userCanOnlyHoldOneActiveToken() throws Exception {
        String userToken = registerUser("Carol", "carol@test.com");

        // First token is created with the next automatic number (service 1 = General Enquiry, prefix A)
        createToken(userToken, 1L).andExpect(jsonPath("$.tokenNumber").value("A001"));

        // A second active token is rejected
        mockMvc.perform(post("/api/tokens")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"serviceId\":1}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("already have an active token")));
    }

    @Test
    void fullQueueLifecycle() throws Exception {
        String aliceToken = registerUser("Alice", "alice2@test.com");
        String bobToken = registerUser("Bob", "bob2@test.com");

        // Two users take tokens for the same service
        createToken(aliceToken, 1L)
                .andExpect(jsonPath("$.tokenNumber").value("A001"))
                .andExpect(jsonPath("$.status").value("WAITING"))
                .andExpect(jsonPath("$.peopleAhead").value(0));

        createToken(bobToken, 1L)
                .andExpect(jsonPath("$.tokenNumber").value("A002"))
                .andExpect(jsonPath("$.status").value("WAITING"))
                .andExpect(jsonPath("$.peopleAhead").value(1))
                .andExpect(jsonPath("$.estimatedWaitMinutes").value(5));

        // Public queue status reflects the database
        mockMvc.perform(get("/api/tokens/status").param("serviceId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentlyServing").value("None"))
                .andExpect(jsonPath("$.nextTokens", contains("A001", "A002")))
                .andExpect(jsonPath("$.waitingCount").value(2));

        // Admin logs in and sees the queue
        String adminToken = login("admin@queue.com", "admin123");
        mockMvc.perform(get("/api/admin/queue")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("serviceId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentlyServing").value("None"))
                .andExpect(jsonPath("$.waitingTokens", hasSize(2)));

        // Call next: A001 becomes SERVING (FIFO)
        mockMvc.perform(post("/api/admin/queue/next")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("serviceId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenNumber").value("A001"))
                .andExpect(jsonPath("$.status").value("SERVING"));

        // Bob (still waiting) gets a "coming soon" notification
        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].message").value("Your token A002 is coming soon."));

        // Alice's token is now SERVING with people ahead = 0
        mockMvc.perform(get("/api/tokens/my")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SERVING"))
                .andExpect(jsonPath("$.peopleAhead").value(0));

        // Admin completes Alice's token
        long aliceTokenId = myTokenId(aliceToken);
        mockMvc.perform(put("/api/admin/tokens/" + aliceTokenId + "/complete")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Alice receives a completion notification
        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].message").value(org.hamcrest.Matchers.containsString("has been completed")));

        // Daily report reflects the day's activity
        mockMvc.perform(get("/api/admin/reports/today")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTokensToday").value(2))
                .andExpect(jsonPath("$.completedTokens").value(1))
                .andExpect(jsonPath("$.pendingTokens").value(1))
                .andExpect(jsonPath("$.todayTokens", hasSize(2)));

        // History only contains the logged-in user's own tokens
        mockMvc.perform(get("/api/tokens/history")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].tokenNumber").value("A001"))
                .andExpect(jsonPath("$[0].status").value("COMPLETED"));
    }

    @Test
    void cancelTokenAndFifoOrder() throws Exception {
        String adminToken = login("admin@queue.com", "admin123");

        // Cancel a waiting token
        String userToken = registerUser("Dave", "dave@test.com");
        createToken(userToken, 2L) // service 2 = Cash Counter, prefix B
                .andExpect(jsonPath("$.tokenNumber").value("B001"));

        long tokenId = myTokenId(userToken);
        mockMvc.perform(put("/api/admin/tokens/" + tokenId + "/cancel")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // The cancelled token appears in history as CANCELLED
        mockMvc.perform(get("/api/tokens/history")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("CANCELLED"));

        // Cancelled tokens are no longer waiting, so calling next finds nothing
        mockMvc.perform(post("/api/admin/queue/next")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("serviceId", "2"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("No waiting tokens in queue"));

        // A completed token cannot be cancelled again (nothing to complete either)
        mockMvc.perform(put("/api/admin/tokens/" + tokenId + "/complete")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminApiIsProtectedFromUsers() throws Exception {
        String userToken = registerUser("Eve", "eve@test.com");

        mockMvc.perform(get("/api/admin/reports/today")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void usersCannotAccessEachOthersTokens() throws Exception {
        String aliceToken = registerUser("Alice", "alice3@test.com");
        String bobToken = registerUser("Bob", "bob3@test.com");

        createToken(bobToken, 1L).andExpect(jsonPath("$.tokenNumber").value("A001"));
        long bobTokenId = myTokenId(bobToken);

        // Alice cannot view Bob's token
        mockMvc.perform(get("/api/tokens/" + bobTokenId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("You are not authorized to view this token"));

        // Bob can view his own token
        mockMvc.perform(get("/api/tokens/" + bobTokenId)
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenNumber").value("A001"));
    }

    @Test
    void unauthenticatedRequestsAreRejected() throws Exception {
        mockMvc.perform(get("/api/tokens/my"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isUnauthorized());
    }
}

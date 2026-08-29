package com.smartqueue;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartqueue.model.SlotOccupancy;
import com.smartqueue.model.SlotOccupancyId;
import com.smartqueue.repository.SlotOccupancyRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end tests for the 1-hour slot booking system: availability,
 * creation, double-booking protection (including the database-level race
 * guard), cancellation, and rescheduling.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BookingFlowIntegrationTest {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SlotOccupancyRepository slotOccupancyRepository;

    private String registerAndGetToken(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Booker", "email", email,
                                "password", "password123", "phone", "1234567890"))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private String body(Long serviceId, LocalDate date, String start) {
        return "{\"serviceId\":" + serviceId + ",\"date\":\"" + DATE.format(date) + "\",\"startTime\":\"" + start + "\"}";
    }

    private long createBooking(String userToken, Long serviceId, LocalDate date, String start) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(serviceId, date, start)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    @Test
    void availabilityCreateAndDoubleBookingProtection() throws Exception {
        String userToken = registerAndGetToken("book1@test.com");
        LocalDate tomorrow = LocalDate.now().plusDays(1);

        // All slots start as available on a fresh day
        mockMvc.perform(get("/api/bookings/availability")
                        .header("Authorization", "Bearer " + userToken)
                        .param("serviceId", "1")
                        .param("date", DATE.format(tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slots[0].start").value("09:00"))
                .andExpect(jsonPath("$.slots[0].end").value("10:00"))
                .andExpect(jsonPath("$.slots[0].available").value(true));

        // Create a booking for 09:00-10:00
        createBooking(userToken, 1L, tomorrow, "09:00");

        // The slot is now booked and unavailable
        mockMvc.perform(get("/api/bookings/availability")
                        .header("Authorization", "Bearer " + userToken)
                        .param("serviceId", "1")
                        .param("date", DATE.format(tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slots[0].booked").value(true))
                .andExpect(jsonPath("$.slots[0].available").value(false))
                .andExpect(jsonPath("$.slots[1].available").value(true));

        // Another user cannot book the same slot
        String otherToken = registerAndGetToken("book2@test.com");
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, tomorrow, "09:00")))
                .andExpect(status().isConflict());

        // The same user cannot double-book the slot either
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, tomorrow, "09:00")))
                .andExpect(status().isConflict());

        // The booking appears in upcoming
        mockMvc.perform(get("/api/bookings/upcoming")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].serviceName").value("General Enquiry"))
                .andExpect(jsonPath("$[0].startTime").value("09:00"))
                .andExpect(jsonPath("$[0].endTime").value("10:00"))
                .andExpect(jsonPath("$[0].cancellable").value(true));
    }

    @Test
    void pastDatesAndTimesAreRejected() throws Exception {
        String userToken = registerAndGetToken("book3@test.com");

        // Yesterday
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, LocalDate.now().minusDays(1), "09:00")))
                .andExpect(status().isBadRequest());

        // Today but an hour that has already passed (00:30 is always past when
        // the test runs; use 00:00 to be safe across execution times)
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, LocalDate.now(), "00:00")))
                .andExpect(status().isBadRequest());

        // Outside business hours
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, LocalDate.now().plusDays(1), "18:00")))
                .andExpect(status().isBadRequest());

        // Malformed inputs
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, LocalDate.now().plusDays(1), "09:30")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void cancelFreesSlotAndGuardsRepeats() throws Exception {
        String userToken = registerAndGetToken("book4@test.com");
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        long bookingId = createBooking(userToken, 1L, tomorrow, "10:00");

        // Cancel frees the slot
        mockMvc.perform(put("/api/bookings/" + bookingId + "/cancel")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        mockMvc.perform(get("/api/bookings/availability")
                        .header("Authorization", "Bearer " + userToken)
                        .param("serviceId", "1")
                        .param("date", DATE.format(tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slots[1].available").value(true));

        // Cannot cancel twice
        mockMvc.perform(put("/api/bookings/" + bookingId + "/cancel")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isBadRequest());

        // Cancelled booking shows up in past list
        mockMvc.perform(get("/api/bookings/past")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("CANCELLED"));

        // The freed slot can be booked again
        createBooking(userToken, 1L, tomorrow, "10:00");
    }

    @Test
    void rescheduleMovesSlotAndRejectsConflicts() throws Exception {
        String alice = registerAndGetToken("book5@test.com");
        String bob = registerAndGetToken("book6@test.com");
        LocalDate tomorrow = LocalDate.now().plusDays(1);

        long aliceBooking = createBooking(alice, 1L, tomorrow, "11:00");
        createBooking(bob, 1L, tomorrow, "12:00");

        // Rescheduling onto Bob's slot is a conflict, and Alice keeps her slot
        mockMvc.perform(put("/api/bookings/" + aliceBooking + "/reschedule")
                        .header("Authorization", "Bearer " + alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, tomorrow, "12:00")))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/bookings/availability")
                        .header("Authorization", "Bearer " + alice)
                        .param("serviceId", "1")
                        .param("date", DATE.format(tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slots[2].booked").value(true))
                .andExpect(jsonPath("$.slots[3].booked").value(true));

        // Rescheduling to a free slot works: old freed, new taken
        mockMvc.perform(put("/api/bookings/" + aliceBooking + "/reschedule")
                        .header("Authorization", "Bearer " + alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, tomorrow, "14:00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startTime").value("14:00"))
                .andExpect(jsonPath("$.endTime").value("15:00"));

        mockMvc.perform(get("/api/bookings/availability")
                        .header("Authorization", "Bearer " + alice)
                        .param("serviceId", "1")
                        .param("date", DATE.format(tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slots[2].available").value(true))
                .andExpect(jsonPath("$.slots[5].booked").value(true));
    }

    @Test
    void usersCannotManageEachOthersBookings() throws Exception {
        String alice = registerAndGetToken("book7@test.com");
        String bob = registerAndGetToken("book8@test.com");
        LocalDate tomorrow = LocalDate.now().plusDays(1);

        long aliceBooking = createBooking(alice, 1L, tomorrow, "15:00");

        mockMvc.perform(put("/api/bookings/" + aliceBooking + "/cancel")
                        .header("Authorization", "Bearer " + bob))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/bookings/" + aliceBooking + "/reschedule")
                        .header("Authorization", "Bearer " + bob)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, tomorrow, "16:00")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void lostRaceOnSlotInsertIsRejectedAtDatabaseLevel() throws Exception {
        String userToken = registerAndGetToken("book9@test.com");
        LocalDate tomorrow = LocalDate.now().plusDays(1);

        // Simulate another transaction winning the race for the slot
        slotOccupancyRepository.insertFresh(new SlotOccupancy(
                new SlotOccupancyId(1L, tomorrow, java.time.LocalTime.of(13, 0)), 999L, LocalDateTime.now()));

        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(1L, tomorrow, "13:00")))
                .andExpect(status().isConflict());
    }

    @Test
    void bookingsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/bookings/upcoming"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/bookings/availability")
                        .param("serviceId", "1")
                        .param("date", DATE.format(LocalDate.now().plusDays(1))))
                .andExpect(status().isUnauthorized());
    }
}

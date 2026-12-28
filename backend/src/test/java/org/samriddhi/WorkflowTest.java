package org.samriddhi;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WorkflowTest {
    @Autowired
    MockMvc mvc;
    @Autowired
    JsonMapper json;

    private Map<String, Object> form(String name, String mobile) {
        var m = new HashMap<String, Object>();
        m.put("submissionKey", UUID.randomUUID().toString());
        m.put("language", "hi");
        m.put("name", name);
        m.put("guardian", "Guardian");
        m.put("age", 30);
        m.put("gender", "female");
        m.put("address", "House 1, Village, Post");
        m.put("constituency", "1. बेहट");
        m.put("pincode", "226001");
        m.put("mobile", mobile);
        m.put("womenCount", 2);
        m.put("wedding", "no");
        m.put("dues", "yes");
        m.put("farmerLoan", 50000);
        m.put("unempMobile", "9876543210");
        m.put("laptopStudents", List.of(Map.of("name", "Student", "status", "passed", "mobile", "9876501234")));
        m.put("upResident", true);
        return m;
    }

    private JsonNode submit(Map<String, Object> body, int expected) throws Exception {
        var res = mvc.perform(post("/api/public/applications").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(body))).andExpect(status().is(expected)).andReturn();
        return json.readTree(res.getResponse().getContentAsString());
    }

    private MockHttpSession login(String username, String password) throws Exception {
        return (MockHttpSession) mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("username", username, "password", password))))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
    }

    private JsonNode read(MockHttpSession session, String url) throws Exception {
        return json.readTree(mvc.perform(get(url).session(session)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
    }

    @Test
    void submissionReachesDashboardAndPermissionsAreEnforced() throws Exception {
        var body = form("=HYPERLINK(\"x\")", "9123456780");
        var first = submit(body, 201);
        assertThat(first.get("applicationNo").asString()).matches("SP-2027-\\d{6}");
        // same request again (double click or retry) does not create a second record
        assertThat(submit(body, 200).get("applicationNo")).isEqualTo(first.get("applicationNo"));
        // same applicant with a new key is a duplicate
        var again = new HashMap<>(body);
        again.put("submissionKey", UUID.randomUUID().toString());
        assertThat(submit(again, 409).get("code").asString()).isEqualTo("DUPLICATE");
        var invalid = form("A", "12345");
        submit(invalid, 400);
        var unknownSeat = form("B", "9123456781");
        unknownSeat.put("constituency", "999. nowhere");
        submit(unknownSeat, 400);

        mvc.perform(get("/api/admin/applications")).andExpect(status().isUnauthorized());
        var admin = login("root", "test-only-password-123");

        var dashboard = read(admin, "/api/admin/dashboard?district=Saharanpur&dues=true&granularity=month");
        assertThat(dashboard.at("/cards/total").asLong()).isEqualTo(1);
        assertThat(dashboard.at("/cards/pending").asLong()).isEqualTo(1);
        assertThat(dashboard.at("/cards/today").asLong()).isEqualTo(1);
        assertThat(dashboard.at("/byDistrict/0/key").asString()).isEqualTo("Saharanpur");
        assertThat(read(admin, "/api/admin/dashboard?district=Agra").at("/cards/total").asLong()).isZero();

        var list = read(admin, "/api/admin/applications?q=" + first.get("applicationNo").asString() + "&sort=name&status=PENDING");
        assertThat(list.get("totalElements").asLong()).isEqualTo(1);
        long id = list.at("/content/0/id").asLong();
        mvc.perform(get("/api/admin/applications?sort=dedupeHash").session(admin)).andExpect(status().isBadRequest());

        String update = json.writeValueAsString(Map.of("status", "APPROVED", "remarks", "Verified", "version",
                read(admin, "/api/admin/applications/" + id).get("version").asLong()));
        mvc.perform(put("/api/admin/applications/" + id + "/status").session(admin)
                .contentType(MediaType.APPLICATION_JSON).content(update)).andExpect(status().isForbidden()); // no CSRF token
        mvc.perform(put("/api/admin/applications/" + id + "/status").session(admin).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(update)).andExpect(status().isOk());
        mvc.perform(put("/api/admin/applications/" + id + "/status").session(admin).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(update)).andExpect(status().isConflict()); // stale version
        var detail = read(admin, "/api/admin/applications/" + id);
        assertThat(detail.get("history").size()).isEqualTo(2);
        assertThat(detail.at("/history/0/changedBy").asString()).contains("root");

        mvc.perform(post("/api/admin/applications/bulk-status").session(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("ids", List.of(id), "status", "REJECTED"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.updated").value(1));

        var csv = mvc.perform(get("/api/admin/applications/export/csv").session(admin)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        assertThat(csv).contains("\"'=HYPERLINK(\"\"x\"\")\"");
        for (String format : List.of("xlsx", "pdf")) {
            var bytes = mvc.perform(get("/api/admin/applications/export/" + format).session(admin))
                    .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
            assertThat(new String(bytes, 0, 2)).isEqualTo(format.equals("pdf") ? "%P" : "PK");
        }

        // Viewer: masked numbers, no updates, no export, no user management.
        var created = mvc.perform(post("/api/admin/users").session(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("username", "viewer1", "fullName", "View Only",
                                "password", "viewer-password-123", "role", "VIEWER"))))
                .andExpect(status().isOk()).andReturn();
        var viewer = login("viewer1", "viewer-password-123");
        assertThat(read(viewer, "/api/admin/applications/" + id).at("/summary/mobile").asString()).isEqualTo("******6780");
        assertThat(read(viewer, "/api/admin/applications?q=9123456780").get("totalElements").asLong()).isZero();
        mvc.perform(get("/api/admin/applications/export/csv").session(viewer)).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/users").session(viewer)).andExpect(status().isForbidden());
        mvc.perform(put("/api/admin/applications/" + id + "/status").session(viewer).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(update)).andExpect(status().isForbidden());

        // Disabling an account ends its live session.
        long viewerId = json.readTree(created.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(put("/api/admin/users/" + viewerId).session(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("fullName", "View Only", "role", "VIEWER", "active", false))))
                .andExpect(status().isOk());
        mvc.perform(get("/api/admin/applications").session(viewer)).andExpect(status().isUnauthorized());

        assertThat(read(admin, "/api/admin/activity").get("totalElements").asLong()).isPositive();
    }

    @Test
    void repeatedBadPasswordsAreLockedOut() throws Exception {
        String body = json.writeValueAsString(Map.of("username", "nobody", "password", "wrong"));
        for (int i = 0; i < 6; i++) {
            mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().is(i < 5 ? 401 : 429));
        }
    }

    @Test
    void crossOriginIsAllowedOnlyForThePublicFormOrigin() throws Exception {
        mvc.perform(options("/api/public/applications").header("Origin", "https://07nityanand.github.io")
                .header("Access-Control-Request-Method", "POST")).andExpect(status().isOk());
        mvc.perform(options("/api/public/applications").header("Origin", "https://evil.example")
                .header("Access-Control-Request-Method", "POST")).andExpect(status().isForbidden());
    }
}

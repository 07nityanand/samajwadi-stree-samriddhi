package org.samriddhi.application;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import org.samriddhi.common.ApiException;
import org.samriddhi.common.Time;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class SubmissionService {
    public record Receipt(String applicationNo, Instant submittedAt, boolean replayed) {
    }

    private final ApplicationRepository applications;
    private final StatusHistoryRepository history;
    private final Constituencies constituencies;
    private final TransactionTemplate tx;

    public SubmissionService(ApplicationRepository applications, StatusHistoryRepository history,
                             Constituencies constituencies, TransactionTemplate tx) {
        this.applications = applications;
        this.history = history;
        this.constituencies = constituencies;
        this.tx = tx;
    }

    public Receipt submit(SubmissionRequest request) {
        var constituency = constituencies.find(request.constituency());
        if (constituency == null) {
            throw ApiException.badRequest("Please select your constituency from the list.");
        }
        boolean wedding = "yes".equals(request.wedding());
        boolean dues = "yes".equals(request.dues());

        // A retry of a request that already succeeded returns the same application.
        var previous = replay(request);
        if (previous != null) {
            return previous;
        }
        String hash = dedupeHash(request);
        if (applications.existsByDedupeHash(hash)) {
            throw duplicate();
        }
        try {
            return tx.execute(status -> save(request, constituency, hash, wedding, dues));
        } catch (DataIntegrityViolationException e) {
            // Lost a race against a concurrent identical submission.
            var winner = replay(request);
            if (winner != null) {
                return winner;
            }
            if (applications.existsByDedupeHash(hash)) {
                throw duplicate();
            }
            throw e;
        }
    }

    private Receipt replay(SubmissionRequest request) {
        return applications.findBySubmissionKey(request.submissionKey())
                .map(a -> {
                    // The key only replays for the same applicant; edited data is not silently discarded.
                    if (!a.getDedupeHash().equals(dedupeHash(request))) {
                        throw duplicate();
                    }
                    return new Receipt(a.getApplicationNo(), a.getSubmittedAt(), true);
                })
                .orElse(null);
    }

    private Receipt save(SubmissionRequest r, Constituencies.Constituency c, String hash, boolean wedding, boolean dues) {
        var a = new Application();
        a.setSubmissionKey(r.submissionKey());
        a.setDedupeHash(hash);
        a.setName(r.name().strip());
        a.setGuardian(r.guardian().strip());
        a.setAge(r.age());
        a.setGender(r.gender());
        a.setMobile(r.mobile());
        a.setAddress(r.address().strip());
        a.setConstituencyNo(c.number());
        a.setConstituency(c.formValue());
        a.setDistrict(c.district());
        a.setState("Uttar Pradesh");
        a.setPincode(r.pincode());
        a.setLanguage(r.language() == null ? "hi" : r.language());
        a.setStatus(ApplicationStatus.PENDING);
        a.setSubmittedAt(Instant.now());
        a.setSubmittedDate(Time.today());

        var students = r.laptopStudents() == null ? List.<SubmissionRequest.Student>of() : r.laptopStudents();
        var d = new ApplicationDetails();
        d.setApplication(a);
        d.setWomenCount(r.womenCount());
        d.setWomenAmount(r.womenCount() * 40_000L);
        d.setWedding(wedding);
        d.setBrideName(wedding ? blank(r.brideName()) : null);
        d.setWeddingDate(wedding ? r.weddingDate() : null);
        d.setDues(dues);
        d.setFarmerLoan(dues ? r.farmerLoan() : null);
        d.setElectricityDue(dues ? r.electricityDue() : null);
        d.setUnempName(blank(r.unempName()));
        d.setUnempAge(r.unempAge());
        d.setUnempMobile(r.unempMobile());
        d.setUnempCount(r.unempCount() == null ? 0 : r.unempCount());
        d.setUnempAmount(d.getUnempCount() * 5_000L);
        d.setLaptopCount(students.size());
        d.setUpResident(true);
        a.setDetails(d);
        for (var s : students) {
            var student = new LaptopStudent();
            student.setApplication(a);
            student.setName(s.name().strip());
            student.setStudyStatus(s.status());
            student.setMobile(s.mobile());
            a.getStudents().add(student);
        }
        applications.saveAndFlush(a);
        a.setApplicationNo(String.format("SP-2027-%06d", a.getId()));

        var h = new StatusHistory();
        h.setApplicationId(a.getId());
        h.setToStatus(ApplicationStatus.PENDING);
        h.setChangedAt(a.getSubmittedAt());
        history.save(h);
        return new Receipt(a.getApplicationNo(), a.getSubmittedAt(), false);
    }

    private static ApiException duplicate() {
        return new ApiException(HttpStatus.CONFLICT, "DUPLICATE",
                "An application for this applicant and mobile number has already been submitted.");
    }

    private static String blank(String s) {
        return s == null || s.isBlank() ? null : s.strip();
    }

    private static String dedupeHash(SubmissionRequest r) {
        String key = r.mobile() + '|' + normalise(r.name()) + '|' + normalise(r.guardian());
        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String normalise(String s) {
        return s.strip().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}

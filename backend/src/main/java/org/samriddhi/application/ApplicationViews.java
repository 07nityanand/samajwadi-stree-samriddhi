package org.samriddhi.application;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class ApplicationViews {

    public record Summary(Long id, String applicationNo, String name, String guardian, int age, String gender,
                          String mobile, String constituency, String district, String pincode,
                          ApplicationStatus status, Instant submittedAt) {
        static Summary of(Application a, boolean pii) {
            return new Summary(a.getId(), a.getApplicationNo(), a.getName(), a.getGuardian(), a.getAge(), a.getGender(),
                    mask(a.getMobile(), pii), a.getConstituency(), a.getDistrict(), a.getPincode(),
                    a.getStatus(), a.getSubmittedAt());
        }
    }

    public record Student(String name, String status, String mobile) {
    }

    public record HistoryEntry(ApplicationStatus fromStatus, ApplicationStatus toStatus, String remarks,
                               String changedBy, Instant changedAt) {
    }

    public record Detail(Summary summary, String address, String state, String language, String remarks,
                         Instant statusUpdatedAt, String statusUpdatedBy, long version,
                         int womenCount, long womenAmount, boolean wedding, String brideName, LocalDate weddingDate,
                         boolean dues, Long farmerLoan, Long electricityDue, String unempName, Integer unempAge,
                         String unempMobile, int unempCount, long unempAmount, boolean upResident,
                         List<Student> laptopStudents, List<HistoryEntry> history) {
    }

    public static String mask(String mobile, boolean pii) {
        return pii ? mobile : "******" + mobile.substring(mobile.length() - 4);
    }

    private ApplicationViews() {
    }
}

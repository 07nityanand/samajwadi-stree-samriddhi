package org.samriddhi.application;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

/** Mirrors the fields and validation rules of the public form. */
public record SubmissionRequest(
        @NotNull @Pattern(regexp = "[A-Za-z0-9-]{16,64}") String submissionKey,
        @Pattern(regexp = "hi|en") String language,
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 150) String guardian,
        @NotNull @Min(18) @Max(120) Integer age,
        @NotNull @Pattern(regexp = "female|male|other") String gender,
        @NotBlank @Size(max = 1000) String address,
        @NotBlank String constituency,
        @NotNull @Pattern(regexp = "2[0-8]\\d{4}") String pincode,
        @NotNull @Pattern(regexp = "[6-9]\\d{9}") String mobile,
        @NotNull @Min(1) @Max(30) Integer womenCount,
        @NotNull @Pattern(regexp = "yes|no") String wedding,
        @Size(max = 150) String brideName,
        LocalDate weddingDate,
        @NotNull @Pattern(regexp = "yes|no") String dues,
        @Min(0) @Max(1_000_000_000_000L) Long farmerLoan,
        @Min(0) @Max(1_000_000_000_000L) Long electricityDue,
        @Size(max = 150) String unempName,
        @Min(15) @Max(80) Integer unempAge,
        @NotNull @Pattern(regexp = "[6-9]\\d{9}") String unempMobile,
        @Min(0) @Max(20) Integer unempCount,
        @Size(max = 10) List<@NotNull @Valid Student> laptopStudents,
        @AssertTrue boolean upResident) {

    public record Student(
            @NotBlank @Size(max = 150) String name,
            @NotNull @Pattern(regexp = "passed|pursuing") String status,
            @NotNull @Pattern(regexp = "[6-9]\\d{9}") String mobile) {
    }
}

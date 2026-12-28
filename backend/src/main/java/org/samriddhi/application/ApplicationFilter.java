package org.samriddhi.application;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.format.annotation.DateTimeFormat;

/** Query-string filters shared by the list, the dashboard and the exports. */
public record ApplicationFilter(
        String q,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        String state,
        String district,
        Integer constituencyNo,
        List<ApplicationStatus> status,
        String name,
        String gender,
        Integer minAge,
        Integer maxAge,
        Boolean mahila,
        Boolean wedding,
        Boolean dues,
        Boolean unemployed,
        Boolean laptop) {

    /** @param searchMobile false for users who only see masked numbers, so search cannot reveal them */
    public Specification<Application> spec(boolean searchMobile) {
        return (root, query, cb) -> cb.and(predicates(root, cb, searchMobile).toArray(Predicate[]::new));
    }

    public List<Predicate> predicates(Root<Application> root, CriteriaBuilder cb, boolean searchMobile) {
        List<Predicate> p = new ArrayList<>();
        if (has(q)) {
            String term = like(q);
            List<Predicate> any = new ArrayList<>();
            for (String field : List.of("applicationNo", "name", "guardian", "address", "pincode", "constituency", "district")) {
                any.add(cb.like(cb.lower(root.get(field)), term, '\\'));
            }
            if (searchMobile) {
                any.add(cb.like(root.get("mobile"), term, '\\'));
            }
            p.add(cb.or(any.toArray(Predicate[]::new)));
        }
        if (from != null) p.add(cb.greaterThanOrEqualTo(root.get("submittedDate"), from));
        if (to != null) p.add(cb.lessThanOrEqualTo(root.get("submittedDate"), to));
        if (has(state)) p.add(cb.equal(root.get("state"), state));
        if (has(district)) p.add(cb.equal(root.get("district"), district));
        if (constituencyNo != null) p.add(cb.equal(root.get("constituencyNo"), constituencyNo));
        if (status != null && !status.isEmpty()) p.add(root.get("status").in(status));
        if (has(name)) p.add(cb.like(cb.lower(root.get("name")), like(name), '\\'));
        if (has(gender)) p.add(cb.equal(root.get("gender"), gender));
        if (minAge != null) p.add(cb.greaterThanOrEqualTo(root.get("age"), minAge));
        if (maxAge != null) p.add(cb.lessThanOrEqualTo(root.get("age"), maxAge));
        if (mahila != null) {
            var count = root.join("details").<Integer>get("womenCount");
            p.add(mahila ? cb.greaterThan(count, 0) : cb.equal(count, 0));
        }
        if (wedding != null) p.add(cb.equal(root.join("details").get("wedding"), wedding));
        if (dues != null) p.add(cb.equal(root.join("details").get("dues"), dues));
        if (unemployed != null) {
            var count = root.join("details").<Integer>get("unempCount");
            p.add(unemployed ? cb.greaterThan(count, 0) : cb.equal(count, 0));
        }
        if (laptop != null) {
            var count = root.join("details").<Integer>get("laptopCount");
            p.add(laptop ? cb.greaterThan(count, 0) : cb.equal(count, 0));
        }
        return p;
    }

    private static boolean has(String s) {
        return s != null && !s.isBlank();
    }

    private static String like(String s) {
        String escaped = s.strip().toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
        return '%' + escaped + '%';
    }
}

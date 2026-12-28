package org.samriddhi.dashboard;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.Predicate;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.samriddhi.application.Application;
import org.samriddhi.application.ApplicationFilter;
import org.samriddhi.common.ApiException;
import org.samriddhi.common.Time;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    public record Count(String key, long count) {
    }

    public record Cards(long total, long pending, long underReview, long approved, long rejected,
                        long today, long thisMonth) {
    }

    public record Dashboard(Cards cards, List<Count> byStatus, List<Count> byState, List<Count> byDistrict,
                            List<Count> byConstituency, List<Count> byGender, List<Count> trend) {
    }

    private final EntityManager em;

    public DashboardService(EntityManager em) {
        this.em = em;
    }

    @Transactional(readOnly = true)
    public Dashboard dashboard(ApplicationFilter filter, String granularity, boolean pii) {
        if (!List.of("day", "week", "month", "year").contains(granularity)) {
            throw ApiException.badRequest("Unknown granularity.");
        }
        var byStatus = group(filter, "status", pii);
        Map<String, Long> status = new java.util.HashMap<>();
        byStatus.forEach(c -> status.put(c.key(), c.count()));
        var byDate = group(filter, "submittedDate", pii);

        LocalDate today = Time.today();
        long todayCount = 0;
        long monthCount = 0;
        Map<String, Long> buckets = new TreeMap<>();
        for (var c : byDate) {
            LocalDate date = LocalDate.parse(c.key());
            if (date.equals(today)) todayCount += c.count();
            if (date.getYear() == today.getYear() && date.getMonth() == today.getMonth()) monthCount += c.count();
            buckets.merge(bucket(date, granularity), c.count(), Long::sum);
        }

        var cards = new Cards(byStatus.stream().mapToLong(Count::count).sum(),
                status.getOrDefault("PENDING", 0L), status.getOrDefault("UNDER_REVIEW", 0L),
                status.getOrDefault("APPROVED", 0L), status.getOrDefault("REJECTED", 0L), todayCount, monthCount);
        return new Dashboard(cards, byStatus, top(group(filter, "state", pii)), top(group(filter, "district", pii)),
                top(group(filter, "constituency", pii)), group(filter, "gender", pii),
                buckets.entrySet().stream().map(e -> new Count(e.getKey(), e.getValue())).toList());
    }

    static String bucket(LocalDate date, String granularity) {
        return switch (granularity) {
            case "week" -> date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).toString();
            case "month" -> date.toString().substring(0, 7);
            case "year" -> String.valueOf(date.getYear());
            default -> date.toString();
        };
    }

    private static List<Count> top(List<Count> counts) {
        var sorted = new ArrayList<>(counts);
        sorted.sort((a, b) -> Long.compare(b.count(), a.count()));
        return sorted;
    }

    private List<Count> group(ApplicationFilter filter, String field, boolean pii) {
        var cb = em.getCriteriaBuilder();
        var query = cb.createTupleQuery();
        var root = query.from(Application.class);
        query.multiselect(root.get(field), cb.count(root))
                .where(filter.predicates(root, cb, pii).toArray(Predicate[]::new))
                .groupBy(root.get(field));
        return em.createQuery(query).getResultList().stream()
                .map(t -> new Count(String.valueOf(t.get(0)), t.get(1, Long.class)))
                .toList();
    }
}

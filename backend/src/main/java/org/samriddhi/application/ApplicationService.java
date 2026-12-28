package org.samriddhi.application;

import static org.samriddhi.application.ApplicationViews.*;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.samriddhi.admin.AdminPrincipal;
import org.samriddhi.admin.AdminUser;
import org.samriddhi.admin.AdminUserRepository;
import org.samriddhi.admin.AuditService;
import org.samriddhi.common.ApiException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {
    public static final Set<String> SORTABLE =
            Set.of("applicationNo", "name", "age", "district", "constituencyNo", "status", "submittedAt");
    public static final int MAX_BULK = 500;

    private final ApplicationRepository applications;
    private final StatusHistoryRepository history;
    private final AdminUserRepository admins;
    private final AuditService audit;

    public ApplicationService(ApplicationRepository applications, StatusHistoryRepository history,
                              AdminUserRepository admins, AuditService audit) {
        this.applications = applications;
        this.history = history;
        this.admins = admins;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public Page<Summary> search(ApplicationFilter filter, int page, int size, String sort, boolean ascending, boolean pii) {
        if (!SORTABLE.contains(sort)) {
            throw ApiException.badRequest("Cannot sort by " + sort);
        }
        var direction = ascending ? Sort.Direction.ASC : Sort.Direction.DESC;
        var pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100),
                Sort.by(direction, sort).and(Sort.by(direction, "id")));
        return applications.findAll(filter.spec(pii), pageable).map(a -> Summary.of(a, pii));
    }

    @Transactional(readOnly = true)
    public Detail detail(Long id, boolean pii) {
        var a = find(id);
        var d = a.getDetails();
        return new Detail(Summary.of(a, pii), a.getAddress(), a.getState(), a.getLanguage(), a.getRemarks(),
                a.getStatusUpdatedAt(), name(a.getStatusUpdatedBy()), a.getVersion(),
                d.getWomenCount(), d.getWomenAmount(), d.isWedding(), d.getBrideName(), d.getWeddingDate(),
                d.isDues(), d.getFarmerLoan(), d.getElectricityDue(), d.getUnempName(), d.getUnempAge(),
                mask(d.getUnempMobile(), pii), d.getUnempCount(), d.getUnempAmount(), d.isUpResident(),
                a.getStudents().stream().map(s -> new Student(s.getName(), s.getStudyStatus(), mask(s.getMobile(), pii))).toList(),
                history.findByApplicationIdOrderByIdDesc(id).stream()
                        .map(h -> new HistoryEntry(h.getFromStatus(), h.getToStatus(), h.getRemarks(),
                                name(h.getChangedBy()), h.getChangedAt()))
                        .toList());
    }

    @Transactional
    public void updateStatus(Long id, ApplicationStatus status, String remarks, Long version, AdminPrincipal by, String ip) {
        var a = find(id);
        if (version != null && version != a.getVersion()) {
            throw new org.springframework.dao.OptimisticLockingFailureException("stale");
        }
        apply(a, status, remarks, admins.getReferenceById(by.id()));
        audit.record(by, "STATUS_UPDATE", a.getApplicationNo() + " -> " + status, ip);
    }

    @Transactional
    public int bulkUpdate(List<Long> ids, ApplicationStatus status, String remarks, AdminPrincipal by, String ip) {
        var found = applications.findAllById(ids.stream().distinct().toList());
        var admin = admins.getReferenceById(by.id());
        found.forEach(a -> apply(a, status, remarks, admin));
        audit.record(by, "BULK_STATUS_UPDATE", found.size() + " applications -> " + status, ip);
        return found.size();
    }

    private void apply(Application a, ApplicationStatus status, String remarks, AdminUser admin) {
        String note = remarks == null || remarks.isBlank() ? null : remarks.strip();
        var h = new StatusHistory();
        h.setApplicationId(a.getId());
        h.setFromStatus(a.getStatus());
        h.setToStatus(status);
        h.setRemarks(note);
        h.setChangedBy(admin);
        h.setChangedAt(Instant.now());
        history.save(h);
        a.setStatus(status);
        if (note != null) {
            a.setRemarks(note);
        }
        a.setStatusUpdatedAt(h.getChangedAt());
        a.setStatusUpdatedBy(admin);
    }

    private Application find(Long id) {
        return applications.findById(id).orElseThrow(() -> ApiException.notFound("Application not found."));
    }

    private static String name(AdminUser u) {
        return u == null ? null : u.getFullName() + " (" + u.getUsername() + ")";
    }
}

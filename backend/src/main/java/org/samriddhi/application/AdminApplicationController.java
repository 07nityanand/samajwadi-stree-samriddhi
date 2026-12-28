package org.samriddhi.application;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.samriddhi.admin.AdminPrincipal;
import org.samriddhi.admin.AuditService;
import org.samriddhi.common.ApiException;
import org.samriddhi.common.Time;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('APPLICATION_VIEW')")
public class AdminApplicationController {

    record PageResponse<T>(List<T> content, long totalElements, int totalPages, int page, int size) {
        static <T> PageResponse<T> of(Page<T> p) {
            return new PageResponse<>(p.getContent(), p.getTotalElements(), p.getTotalPages(), p.getNumber(), p.getSize());
        }
    }

    record StatusRequest(@NotNull ApplicationStatus status, @Size(max = 1000) String remarks, Long version) {
    }

    record BulkStatusRequest(@NotEmpty @Size(max = ApplicationService.MAX_BULK) List<@NotNull Long> ids,
                             @NotNull ApplicationStatus status, @Size(max = 1000) String remarks) {
    }

    private final ApplicationService service;
    private final ExportService exports;
    private final Constituencies constituencies;
    private final AuditService audit;

    public AdminApplicationController(ApplicationService service, ExportService exports,
                                      Constituencies constituencies, AuditService audit) {
        this.service = service;
        this.exports = exports;
        this.constituencies = constituencies;
        this.audit = audit;
    }

    @GetMapping("/applications")
    PageResponse<ApplicationViews.Summary> list(ApplicationFilter filter,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "20") int size,
                                                @RequestParam(defaultValue = "submittedAt") String sort,
                                                @RequestParam(defaultValue = "false") boolean asc,
                                                @AuthenticationPrincipal AdminPrincipal me) {
        return PageResponse.of(service.search(filter, page, size, sort, asc, me.pii()));
    }

    @GetMapping("/applications/{id}")
    ApplicationViews.Detail detail(@PathVariable Long id, @AuthenticationPrincipal AdminPrincipal me,
                                   HttpServletRequest request) {
        var detail = service.detail(id, me.pii());
        audit.record(me, "VIEW_APPLICATION", detail.summary().applicationNo(), request.getRemoteAddr());
        return detail;
    }

    @PutMapping("/applications/{id}/status")
    @PreAuthorize("hasAuthority('APPLICATION_UPDATE_STATUS')")
    void status(@PathVariable Long id, @Valid @RequestBody StatusRequest body,
                @AuthenticationPrincipal AdminPrincipal me, HttpServletRequest request) {
        service.updateStatus(id, body.status(), body.remarks(), body.version(), me, request.getRemoteAddr());
    }

    @PostMapping("/applications/bulk-status")
    @PreAuthorize("hasAuthority('APPLICATION_BULK_UPDATE')")
    Map<String, Integer> bulk(@Valid @RequestBody BulkStatusRequest body,
                              @AuthenticationPrincipal AdminPrincipal me, HttpServletRequest request) {
        return Map.of("updated", service.bulkUpdate(body.ids(), body.status(), body.remarks(), me, request.getRemoteAddr()));
    }

    @GetMapping("/applications/export/{format}")
    @PreAuthorize("hasAuthority('APPLICATION_EXPORT') and hasAuthority('APPLICATION_VIEW_PII')")
    void export(@PathVariable String format, ApplicationFilter filter, @AuthenticationPrincipal AdminPrincipal me,
                HttpServletRequest request, HttpServletResponse response) throws IOException {
        String type = switch (format) {
            case "csv" -> "text/csv; charset=UTF-8";
            case "xlsx" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "pdf" -> "application/pdf";
            default -> throw ApiException.badRequest("Unknown export format.");
        };
        audit.record(me, "EXPORT", format + " " + (request.getQueryString() == null ? "(all)" : request.getQueryString()),
                request.getRemoteAddr());
        response.setContentType(type);
        response.setHeader("Content-Disposition", "attachment; filename=\"applications-" + Time.today() + "." + format + "\"");
        // Row limits are checked before the first byte is written, so errors still produce a JSON response.
        var out = response.getOutputStream();
        switch (format) {
            case "csv" -> exports.csv(filter, out);
            case "xlsx" -> exports.excel(filter, out);
            default -> exports.pdf(filter, out);
        }
    }

    @GetMapping("/constituencies")
    List<Constituencies.Constituency> constituencies() {
        return constituencies.all();
    }
}

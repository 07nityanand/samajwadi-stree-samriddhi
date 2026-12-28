package org.samriddhi.dashboard;

import org.samriddhi.admin.AdminPrincipal;
import org.samriddhi.application.ApplicationFilter;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class DashboardController {
    private final DashboardService dashboard;

    public DashboardController(DashboardService dashboard) {
        this.dashboard = dashboard;
    }

    @GetMapping("/api/admin/dashboard")
    @PreAuthorize("hasAuthority('APPLICATION_VIEW')")
    DashboardService.Dashboard get(ApplicationFilter filter,
                                   @RequestParam(defaultValue = "day") String granularity,
                                   @AuthenticationPrincipal AdminPrincipal me) {
        return dashboard.dashboard(filter, granularity, me.pii());
    }
}

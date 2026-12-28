package org.samriddhi.admin;

import java.time.Instant;
import org.springframework.stereotype.Service;

@Service
public class AuditService {
    private final ActivityRepository activities;

    public AuditService(ActivityRepository activities) {
        this.activities = activities;
    }

    public void record(AdminPrincipal by, String action, String details, String ip) {
        record(by.id(), by.username(), action, details, ip);
    }

    public void record(Long adminId, String username, String action, String details, String ip) {
        var a = new Activity();
        a.setAdminId(adminId);
        a.setUsername(cut(username, 60));
        a.setAction(action);
        a.setDetails(cut(details, 1000));
        a.setIpAddress(cut(ip, 45));
        a.setCreatedAt(Instant.now());
        activities.save(a);
    }

    private static String cut(String s, int max) {
        return s == null || s.length() <= max ? s : s.substring(0, max);
    }
}

package org.samriddhi.admin;

import java.io.Serializable;
import java.util.List;

public record AdminPrincipal(Long id, String username, String fullName, String role, List<String> permissions,
                             int credentialsVersion) implements Serializable {

    static AdminPrincipal of(AdminUser u) {
        return new AdminPrincipal(u.getId(), u.getUsername(), u.getFullName(), u.getRole().getName(),
                u.getRole().getPermissions().stream().map(Permission::getName).sorted().toList(), u.getCredentialsVersion());
    }

    public boolean pii() {
        return permissions.contains("APPLICATION_VIEW_PII");
    }
}

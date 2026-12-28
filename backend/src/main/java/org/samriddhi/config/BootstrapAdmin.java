package org.samriddhi.config;

import java.time.Instant;
import java.util.Locale;
import org.samriddhi.admin.AdminUser;
import org.samriddhi.admin.AdminUserRepository;
import org.samriddhi.admin.RoleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the first Super Admin from environment variables when no admin exists yet. */
@Component
public class BootstrapAdmin implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(BootstrapAdmin.class);

    private final AppProperties properties;
    private final AdminUserRepository users;
    private final RoleRepository roles;
    private final PasswordEncoder encoder;

    public BootstrapAdmin(AppProperties properties, AdminUserRepository users, RoleRepository roles, PasswordEncoder encoder) {
        this.properties = properties;
        this.users = users;
        this.roles = roles;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.count() > 0) {
            return;
        }
        String username = properties.bootstrapAdminUsername();
        String password = properties.bootstrapAdminPassword();
        if (username == null || username.isBlank() || password == null || password.length() < 12 || password.length() > 72) {
            log.warn("No admin users exist. Set BOOTSTRAP_ADMIN_USERNAME and BOOTSTRAP_ADMIN_PASSWORD (12-72 chars) and restart.");
            return;
        }
        var u = new AdminUser();
        u.setUsername(username.strip().toLowerCase(Locale.ROOT));
        u.setFullName("Super Admin");
        u.setPasswordHash(encoder.encode(password));
        u.setRole(roles.findByName("SUPER_ADMIN").orElseThrow());
        u.setActive(true);
        u.setCreatedAt(Instant.now());
        users.save(u);
        log.info("Created the initial Super Admin account. Remove the bootstrap variables now.");
    }
}

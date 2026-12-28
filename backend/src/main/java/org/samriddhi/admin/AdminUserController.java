package org.samriddhi.admin;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import org.samriddhi.common.ApiException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminUserController {
    record UserView(Long id, String username, String fullName, String role, boolean active, Instant lastLoginAt) {
        static UserView of(AdminUser u) {
            return new UserView(u.getId(), u.getUsername(), u.getFullName(), u.getRole().getName(), u.isActive(), u.getLastLoginAt());
        }
    }

    record CreateRequest(@NotNull @Pattern(regexp = "[A-Za-z0-9._-]{3,60}") String username,
                         @NotBlank @Size(max = 150) String fullName,
                         @NotNull @Size(min = 12, max = 72) String password,
                         @NotBlank String role) {
    }

    record UpdateRequest(@NotBlank @Size(max = 150) String fullName, @NotBlank String role, boolean active,
                         @Size(min = 12, max = 72) String password) {
    }

    record ActivityPage(List<Activity> content, long totalElements, int totalPages) {
    }

    private final AdminUserRepository users;
    private final RoleRepository roles;
    private final ActivityRepository activities;
    private final PasswordEncoder encoder;
    private final AuditService audit;

    public AdminUserController(AdminUserRepository users, RoleRepository roles, ActivityRepository activities,
                               PasswordEncoder encoder, AuditService audit) {
        this.users = users;
        this.roles = roles;
        this.activities = activities;
        this.encoder = encoder;
        this.audit = audit;
    }

    @GetMapping("/users")
    @PreAuthorize("hasAuthority('ADMIN_MANAGE')")
    List<UserView> list() {
        return users.findAll(Sort.by("username")).stream().map(UserView::of).toList();
    }

    @PostMapping("/users")
    @PreAuthorize("hasAuthority('ADMIN_MANAGE')")
    @Transactional
    UserView create(@Valid @RequestBody CreateRequest body, @AuthenticationPrincipal AdminPrincipal me,
                    HttpServletRequest request) {
        String username = body.username().toLowerCase(Locale.ROOT);
        if (users.existsByUsername(username)) {
            throw new ApiException(HttpStatus.CONFLICT, "DUPLICATE", "That username is already taken.");
        }
        var u = new AdminUser();
        u.setUsername(username);
        u.setFullName(body.fullName().strip());
        u.setPasswordHash(encoder.encode(body.password()));
        u.setRole(role(body.role()));
        u.setActive(true);
        u.setCreatedAt(Instant.now());
        users.save(u);
        audit.record(me, "USER_CREATE", username + " as " + body.role(), request.getRemoteAddr());
        return UserView.of(u);
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasAuthority('ADMIN_MANAGE')")
    @Transactional
    UserView update(@PathVariable Long id, @Valid @RequestBody UpdateRequest body,
                    @AuthenticationPrincipal AdminPrincipal me, HttpServletRequest request) {
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found."));
        var role = role(body.role());
        boolean roleOrStateChanged = !u.getRole().getName().equals(role.getName()) || u.isActive() != body.active();
        // Blocking changes to your own role or state also guarantees one active Super Admin always remains.
        if (u.getId().equals(me.id()) && (roleOrStateChanged || body.password() != null)) {
            throw ApiException.badRequest("You cannot change your own role, status or password here.");
        }
        u.setFullName(body.fullName().strip());
        u.setRole(role);
        u.setActive(body.active());
        if (body.password() != null) {
            u.setPasswordHash(encoder.encode(body.password()));
        }
        if (roleOrStateChanged || body.password() != null) {
            u.setCredentialsVersion(u.getCredentialsVersion() + 1);
        }
        audit.record(me, "USER_UPDATE", u.getUsername() + " role=" + role.getName() + " active=" + body.active()
                + (body.password() == null ? "" : " password reset"), request.getRemoteAddr());
        return UserView.of(u);
    }

    @GetMapping("/activity")
    @PreAuthorize("hasAuthority('ACTIVITY_VIEW')")
    ActivityPage activity(@RequestParam(defaultValue = "0") int page) {
        var result = activities.findAll(PageRequest.of(Math.max(page, 0), 50, Sort.by(Sort.Direction.DESC, "id")));
        return new ActivityPage(result.getContent(), result.getTotalElements(), result.getTotalPages());
    }

    private Role role(String name) {
        return roles.findByName(name).orElseThrow(() -> ApiException.badRequest("Unknown role."));
    }
}

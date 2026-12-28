package org.samriddhi.admin;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import org.samriddhi.common.ApiException;
import org.samriddhi.common.RateLimiter;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    record LoginRequest(@NotBlank @Size(max = 60) String username, @NotBlank @Size(max = 72) String password) {
    }

    record PasswordRequest(@NotBlank @Size(max = 72) String currentPassword,
                           @NotNull @Size(min = 12, max = 72) String newPassword) {
    }

    private static final int MAX_FAILURES = 5;
    private static final Duration LOCK = Duration.ofMinutes(15);

    private final AdminUserRepository users;
    private final PasswordEncoder encoder;
    private final SecurityContextRepository contexts;
    private final RateLimiter limiter;
    private final AuditService audit;
    private final String dummyHash;

    public AuthController(AdminUserRepository users, PasswordEncoder encoder, SecurityContextRepository contexts,
                          RateLimiter limiter, AuditService audit) {
        this.users = users;
        this.encoder = encoder;
        this.contexts = contexts;
        this.limiter = limiter;
        this.audit = audit;
        this.dummyHash = encoder.encode("timing-equaliser");
    }

    /** Issues the CSRF cookie before the first state-changing request. */
    @GetMapping("/csrf")
    void csrf(CsrfToken token) {
        token.getToken();
    }

    @PostMapping("/login")
    AdminPrincipal login(@Valid @RequestBody LoginRequest body, HttpServletRequest request, HttpServletResponse response) {
        String username = body.username().strip().toLowerCase(Locale.ROOT);
        String ip = request.getRemoteAddr();
        // Keyed on user and address so one attacker cannot lock the real admin out from elsewhere.
        String key = "login:" + username + "|" + ip;
        if (limiter.exceeded(key, MAX_FAILURES) || limiter.exceeded("login-ip:" + ip, MAX_FAILURES * 6)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "LOCKED", "Too many failed attempts. Try again in 15 minutes.");
        }
        var user = users.findByUsername(username).orElse(null);
        boolean matches = encoder.matches(body.password(), user == null ? dummyHash : user.getPasswordHash());
        if (user == null || !matches || !user.isActive()) {
            limiter.hit(key, MAX_FAILURES, LOCK);
            limiter.hit("login-ip:" + ip, MAX_FAILURES * 6, LOCK);
            audit.record(null, username, "LOGIN_FAILED", null, ip);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", "Incorrect username or password.");
        }
        limiter.reset(key);
        user.setLastLoginAt(Instant.now());
        users.save(user);
        var principal = AdminPrincipal.of(user);
        signIn(principal, request, response);
        audit.record(principal, "LOGIN", null, ip);
        return principal;
    }

    @GetMapping("/me")
    AdminPrincipal me(@AuthenticationPrincipal AdminPrincipal me) {
        return me;
    }

    @PostMapping("/password")
    void password(@Valid @RequestBody PasswordRequest body, @AuthenticationPrincipal AdminPrincipal me,
                  HttpServletRequest request, HttpServletResponse response) {
        var user = users.findById(me.id()).orElseThrow();
        if (!encoder.matches(body.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect.");
        }
        user.setPasswordHash(encoder.encode(body.newPassword()));
        user.setCredentialsVersion(user.getCredentialsVersion() + 1);
        users.save(user);
        signIn(AdminPrincipal.of(user), request, response);
        audit.record(me, "PASSWORD_CHANGE", null, request.getRemoteAddr());
    }

    private void signIn(AdminPrincipal principal, HttpServletRequest request, HttpServletResponse response) {
        if (request.getSession(false) != null) {
            request.changeSessionId(); // prevents session fixation
        }
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(token(principal));
        SecurityContextHolder.setContext(context);
        contexts.saveContext(context, request, response);
    }

    static UsernamePasswordAuthenticationToken token(AdminPrincipal principal) {
        List<SimpleGrantedAuthority> authorities =
                principal.permissions().stream().map(SimpleGrantedAuthority::new).toList();
        return UsernamePasswordAuthenticationToken.authenticated(principal, null, authorities);
    }
}

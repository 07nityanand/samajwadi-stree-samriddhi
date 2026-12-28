package org.samriddhi.config;

import java.util.List;
import org.samriddhi.admin.AdminUserRepository;
import org.samriddhi.admin.SessionRevocationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableMethodSecurity
@org.springframework.scheduling.annotation.EnableScheduling
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, AppProperties properties, AdminUserRepository users,
                                    SecurityContextRepository contexts) throws Exception {
        // Only the public submission endpoint is callable cross-origin, and never with cookies.
        var publicCors = new CorsConfiguration();
        publicCors.setAllowedOrigins(properties.allowedOrigins());
        publicCors.setAllowedMethods(List.of("POST"));
        publicCors.setAllowedHeaders(List.of("Content-Type"));
        var cors = new UrlBasedCorsConfigurationSource();
        cors.registerCorsConfiguration("/api/public/**", publicCors);

        http.cors(c -> c.configurationSource(cors))
                .csrf(c -> c.spa().ignoringRequestMatchers("/api/public/**"))
                .securityContext(c -> c.securityContextRepository(contexts))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/api/public/**", "/api/auth/csrf", "/api/auth/login").permitAll()
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().permitAll()) // static admin UI
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .headers(h -> h.contentSecurityPolicy(csp -> csp.policyDirectives(
                        "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; "
                                + "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                                + "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; "
                                + "connect-src 'self'; frame-ancestors 'none'")))
                .logout(l -> l.logoutUrl("/api/auth/logout")
                        .logoutSuccessHandler((req, res, auth) -> res.setStatus(204)))
                .addFilterBefore(new SessionRevocationFilter(users), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    /** Authentication is handled by AuthController; this suppresses Spring's generated default user. */
    @Bean
    UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException(username);
        };
    }
}

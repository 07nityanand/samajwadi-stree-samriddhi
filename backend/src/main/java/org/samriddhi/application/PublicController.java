package org.samriddhi.application;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import org.samriddhi.common.ApiException;
import org.samriddhi.common.RateLimiter;
import org.samriddhi.config.AppProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final SubmissionService submissions;
    private final RateLimiter limiter;
    private final AppProperties properties;

    public PublicController(SubmissionService submissions, RateLimiter limiter, AppProperties properties) {
        this.submissions = submissions;
        this.limiter = limiter;
        this.properties = properties;
    }

    @PostMapping("/applications")
    ResponseEntity<SubmissionService.Receipt> submit(@Valid @RequestBody SubmissionRequest body, HttpServletRequest request) {
        if (!limiter.hit("submit:" + request.getRemoteAddr(), properties.submissionsPer10Minutes(), Duration.ofMinutes(10))) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED",
                    "Too many submissions from this network. Please try again in a few minutes.");
        }
        var receipt = submissions.submit(body);
        return ResponseEntity.status(receipt.replayed() ? HttpStatus.OK : HttpStatus.CREATED).body(receipt);
    }
}

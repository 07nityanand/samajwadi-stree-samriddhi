package org.samriddhi.common;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** Fixed-window counter. In-memory, so limits are per application instance. */
@Component
public class RateLimiter {
    private record Window(long resetAt, int count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    /** Records one hit and reports whether it is still within the limit. */
    public boolean hit(String key, int limit, Duration window) {
        return windows.compute(key, (k, w) -> {
            long now = System.currentTimeMillis();
            return w == null || now >= w.resetAt ? new Window(now + window.toMillis(), 1) : new Window(w.resetAt, w.count + 1);
        }).count <= limit;
    }

    public boolean exceeded(String key, int limit) {
        Window w = windows.get(key);
        return w != null && System.currentTimeMillis() < w.resetAt && w.count >= limit;
    }

    public void reset(String key) {
        windows.remove(key);
    }

    @org.springframework.scheduling.annotation.Scheduled(fixedDelay = 600_000)
    void evict() {
        long now = System.currentTimeMillis();
        windows.values().removeIf(w -> now >= w.resetAt);
    }
}

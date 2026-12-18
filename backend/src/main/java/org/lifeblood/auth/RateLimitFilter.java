package org.lifeblood.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int DEFAULT_MAX_PER_MINUTE = 120;
    private final int authSosMaxPerMinute;

    public RateLimitFilter(
            @org.springframework.beans.factory.annotation.Value("${lifeblood.security.rate-limit-auth-per-minute:25}") int authSosMaxPerMinute) {
        this.authSosMaxPerMinute = authSosMaxPerMinute;
    }

    private record WindowCounter(long minuteEpoch, int count) {}
    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        boolean strictBucket = path.startsWith("/api/v1/auth/") || path.startsWith("/api/v1/emergency/");
        int limit = strictBucket ? authSosMaxPerMinute : DEFAULT_MAX_PER_MINUTE;

        String ip = request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr();
        String key = ip + ":" + (strictBucket ? "strict" : "std");
        long currentMinute = Instant.now().getEpochSecond() / 60;

        WindowCounter updated = counters.compute(key, (k, existing) -> {
            if (existing == null || existing.minuteEpoch() != currentMinute) {
                return new WindowCounter(currentMinute, 1);
            }
            return new WindowCounter(currentMinute, existing.count() + 1);
        });

        if (updated.count() > limit) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType("application/json");
            response.getWriter().write("{\"status\":429,\"message\":\"Rate limit exceeded. Please wait a moment before trying again.\"}");
            return;
        }
        filterChain.doFilter(request, response);
    }
}

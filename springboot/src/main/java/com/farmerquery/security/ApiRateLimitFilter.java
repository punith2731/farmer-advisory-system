package com.farmerquery.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/** Small in-process abuse guard. Use a shared Redis-backed limit at larger scale. */
@Component
public class ApiRateLimitFilter extends OncePerRequestFilter {
    private record Window(long startedAt, AtomicInteger requests) { }
    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        Rule rule = ruleFor(path);
        if (rule == null || "OPTIONS".equalsIgnoreCase(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        String key = path + ":" + clientIp(request);
        long now = System.currentTimeMillis();
        Window window = windows.compute(key, (ignored, current) -> {
            if (current == null || now - current.startedAt() >= rule.window().toMillis()) {
                return new Window(now, new AtomicInteger(1));
            }
            current.requests().incrementAndGet();
            return current;
        });
        int count = window.requests().get();
        if (count > rule.limit()) {
            response.setStatus(HttpServletResponse.SC_TOO_MANY_REQUESTS);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Retry-After", String.valueOf(Math.max(1, (rule.window().toMillis() - (now - window.startedAt())) / 1000)));
            objectMapper.writeValue(response.getWriter(), Map.of("error", "Too many requests. Please wait and try again."));
            return;
        }
        chain.doFilter(request, response);
    }

    @Scheduled(fixedDelayString = "${rate-limit.cleanup-ms:300000}")
    void removeExpiredWindows() {
        long cutoff = System.currentTimeMillis() - Duration.ofMinutes(15).toMillis();
        windows.entrySet().removeIf(entry -> entry.getValue().startedAt() < cutoff);
    }

    private Rule ruleFor(String path) {
        if (path.startsWith("/api/auth/otp/")) return new Rule(5, Duration.ofMinutes(15));
        if (path.equals("/api/chat")) return new Rule(30, Duration.ofMinutes(1));
        if (path.equals("/api/prices")) return new Rule(20, Duration.ofMinutes(1));
        return null;
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        return forwarded == null || forwarded.isBlank() ? request.getRemoteAddr() : forwarded.split(",")[0].trim();
    }

    private record Rule(int limit, Duration window) { }
}

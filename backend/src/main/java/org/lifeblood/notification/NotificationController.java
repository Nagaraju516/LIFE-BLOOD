package org.lifeblood.notification;

import org.lifeblood.auth.AuthPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(Map.of(
                "unreadCount", service.unreadCount(principal.userId()),
                "items", service.getUserNotifications(principal.userId())
        ));
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Map<String, String>> markRead(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id) {
        service.markRead(id, principal.userId());
        return ResponseEntity.ok(Map.of("status", "read"));
    }
}

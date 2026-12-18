package org.lifeblood.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository repo;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(NotificationRepository repo, SimpMessagingTemplate messagingTemplate) {
        this.repo = repo;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public Notification notifyUser(
            Long userId, String category, String title, String message, String refType, String refId) {
        Notification n = new Notification();
        n.setRecipientUserId(userId);
        n.setCategory(category);
        n.setTitle(title);
        n.setMessage(message);
        n.setReferenceType(refType);
        n.setReferenceId(refId);
        n = repo.save(n);

        try {
            messagingTemplate.convertAndSend("/topic/user-" + userId, n);
        } catch (Exception ignored) {
            // Do not fail database transaction if WebSocket broker has no active subscribers
        }
        log.info("[IN_APP / LOCAL_DEV_SIM] user={} category={} title={}", userId, category, title);
        return n;
    }

    public void broadcastEmergencyAlert(String trackingCode, String bloodGroup, String district, String hospitalName) {
        try {
            messagingTemplate.convertAndSend("/topic/emergency-alerts", Map.of(
                    "trackingCode", trackingCode,
                    "bloodGroup", bloodGroup,
                    "district", district,
                    "hospitalName", hospitalName
            ));
        } catch (Exception ignored) {
        }
        log.info("[EMERGENCY_WS_BROADCAST] tracking={} group={} district={}", trackingCode, bloodGroup, district);
    }

    public List<Notification> getUserNotifications(Long userId) {
        return repo.findTop50ByRecipientUserIdOrderByCreatedAtDesc(userId);
    }

    public long unreadCount(Long userId) {
        return repo.countByRecipientUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markRead(Long notificationId, Long userId) {
        repo.findById(notificationId).ifPresent(n -> {
            if (n.getRecipientUserId().equals(userId)) {
                n.setRead(true);
                repo.save(n);
            }
        });
    }
}

package org.lifeblood.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop50ByRecipientUserIdOrderByCreatedAtDesc(Long userId);
    long countByRecipientUserIdAndIsReadFalse(Long userId);
}

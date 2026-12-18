package org.lifeblood.audit;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

/**
 * Append-only immutable audit log service. No update or delete operations are exposed.
 */
@Service
public class AuditService {
    private final AuditLogRepository repository;

    public AuditService(AuditLogRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public AuditLog record(Long actorUserId, String actorRole, String action, String targetType, String targetId, String details, String ipAddress, String severity) {
        AuditLog log = new AuditLog();
        log.setActorUserId(actorUserId);
        log.setActorRole(actorRole);
        log.setAction(action);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setDetails(details);
        log.setIpAddress(ipAddress);
        log.setSeverity(severity == null ? "INFO" : severity);
        return repository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> latestLogs() {
        return repository.findTop100ByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<AuditLog> securityAlerts() {
        return repository.findTop50BySeverityOrderByCreatedAtDesc("ALERT");
    }
}

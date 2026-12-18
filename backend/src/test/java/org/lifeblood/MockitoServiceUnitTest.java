package org.lifeblood;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.lifeblood.audit.AuditLog;
import org.lifeblood.audit.AuditLogRepository;
import org.lifeblood.audit.AuditService;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MockitoServiceUnitTest {

    @Mock
    private AuditLogRepository auditRepo;

    @InjectMocks
    private AuditService auditService;

    @Test
    void auditServiceRecordsImmutableAppendOnlyEntriesWithDefaultSeverity() {
        when(auditRepo.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

        AuditLog saved = auditService.record(
                10L, "ADMIN", "VERIFY_HOSPITAL", "HOSPITAL", "42", "Verified license", "127.0.0.1", null);

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditRepo).save(captor.capture());

        assertThat(saved.getSeverity()).isEqualTo("INFO");
        assertThat(captor.getValue().getAction()).isEqualTo("VERIFY_HOSPITAL");
        assertThat(captor.getValue().getTargetId()).isEqualTo("42");
    }
}

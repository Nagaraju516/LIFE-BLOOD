package org.lifeblood.document;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UploadedDocumentRepository extends JpaRepository<UploadedDocument, Long> {
    List<UploadedDocument> findByOwnerUserIdOrderByCreatedAtDesc(Long ownerUserId);
    List<UploadedDocument> findByRequestIdOrderByCreatedAtDesc(Long requestId);
}

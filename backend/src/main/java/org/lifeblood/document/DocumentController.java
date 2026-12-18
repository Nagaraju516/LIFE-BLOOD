package org.lifeblood.document;

import org.lifeblood.audit.AuditService;
import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "application/pdf", "image/png", "image/jpeg", "image/webp"
    );

    private final UploadedDocumentRepository docRepo;
    private final AuditService auditService;
    private final Path uploadRoot;

    public DocumentController(
            UploadedDocumentRepository docRepo,
            AuditService auditService,
            @Value("${lifeblood.storage.local-dir:./uploads}") String uploadDir) {
        this.docRepo = docRepo;
        this.auditService = auditService;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<UploadedDocument> upload(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "documentType", defaultValue = "PRESCRIPTION") String documentType,
            @RequestParam(value = "requestId", required = false) Long requestId) throws IOException {
        if (file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file cannot be empty.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_MIME_TYPES.contains(contentType.toLowerCase())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PDF, PNG, JPEG, and WEBP files are allowed.");
        }

        Files.createDirectories(uploadRoot);
        String ext = switch (contentType.toLowerCase()) {
            case "application/pdf" -> ".pdf";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
        String safeFileName = UUID.randomUUID() + ext;
        Path target = uploadRoot.resolve(safeFileName).normalize();
        if (!target.startsWith(uploadRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid storage path.");
        }
        Files.copy(file.getInputStream(), target);

        UploadedDocument doc = new UploadedDocument();
        doc.setOwnerUserId(principal.userId());
        doc.setRequestId(requestId);
        doc.setDocumentType(documentType.toUpperCase());
        doc.setOriginalFilename(file.getOriginalFilename() == null ? safeFileName : file.getOriginalFilename());
        doc.setStoredPath(safeFileName);
        doc.setMimeType(contentType);
        doc.setFileSizeBytes(file.getSize());
        doc = docRepo.save(doc);

        auditService.record(principal.userId(), String.join(",", principal.roles()), "DOCUMENT_UPLOADED",
                "DOCUMENT", String.valueOf(doc.getId()), doc.getDocumentType(), null, "INFO");
        return ResponseEntity.ok(doc);
    }

    @GetMapping("/mine")
    public ResponseEntity<List<UploadedDocument>> myDocuments(@AuthenticationPrincipal AuthPrincipal principal) {
        return ResponseEntity.ok(docRepo.findByOwnerUserIdOrderByCreatedAtDesc(principal.userId()));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id) throws IOException {
        UploadedDocument doc = docRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));

        boolean isPrivileged = principal.roles().stream()
                .anyMatch(r -> Set.of("HOSPITAL", "BLOOD_BANK", "ADMIN", "SUPER_ADMIN").contains(r));
        if (!isPrivileged && !principal.userId().equals(doc.getOwnerUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied to medical document.");
        }

        Path path = uploadRoot.resolve(doc.getStoredPath()).normalize();
        if (!path.startsWith(uploadRoot) || !Files.exists(path)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Stored file missing.");
        }
        Resource resource = new UrlResource(path.toUri());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(doc.getMimeType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getOriginalFilename().replace("\"", "") + "\"")
                .body(resource);
    }

    @PostMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('HOSPITAL','ADMIN','SUPER_ADMIN')")
    @Transactional
    public ResponseEntity<UploadedDocument> verifyDocument(
            @AuthenticationPrincipal AuthPrincipal principal,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        UploadedDocument doc = docRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        String status = body.getOrDefault("status", "VERIFIED").toUpperCase();
        if (!Set.of("VERIFIED", "REJECTED").contains(status)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid verification status.");
        }
        doc.setVerificationStatus(status);
        doc.setVerifiedByUserId(principal.userId());
        doc.setVerifiedAt(Instant.now());
        doc = docRepo.save(doc);

        auditService.record(principal.userId(), String.join(",", principal.roles()), "DOCUMENT_" + status,
                "DOCUMENT", String.valueOf(doc.getId()), "Medical/license document " + status, null, "INFO");
        return ResponseEntity.ok(doc);
    }
}

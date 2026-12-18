package org.lifeblood.institution;

import org.lifeblood.audit.AuditService;
import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/blood-banks")
public class BloodBankController {

    private final InstitutionRepositories.BloodBankRepository bankRepo;
    private final InstitutionRepositories.BloodInventoryRepository invRepo;
    private final InstitutionRepositories.BloodColdChainLogRepository coldRepo;
    private final InstitutionRepositories.BloodStockTransferRepository transferRepo;
    private final InstitutionRepositories.BloodRecallRepository recallRepo;
    private final AuditService auditService;

    public BloodBankController(
            InstitutionRepositories.BloodBankRepository bankRepo,
            InstitutionRepositories.BloodInventoryRepository invRepo,
            InstitutionRepositories.BloodColdChainLogRepository coldRepo,
            InstitutionRepositories.BloodStockTransferRepository transferRepo,
            InstitutionRepositories.BloodRecallRepository recallRepo,
            AuditService auditService) {
        this.bankRepo = bankRepo;
        this.invRepo = invRepo;
        this.coldRepo = coldRepo;
        this.transferRepo = transferRepo;
        this.recallRepo = recallRepo;
        this.auditService = auditService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('BLOOD_BANK')")
    public ResponseEntity<Map<String, Object>> dashboard(@AuthenticationPrincipal AuthPrincipal principal) {
        InstitutionEntities.BloodBank bank = bankRepo.findFirstByOwnerUserId(principal.userId()).orElse(null);
        if (bank == null) {
            return ResponseEntity.ok(Map.of("bloodBank", Map.of(), "inventory", List.of()));
        }
        List<InstitutionEntities.BloodInventory> inv = invRepo.findByBloodBankIdOrderByExpiresAtAsc(bank.getId());
        List<InstitutionEntities.BloodInventory> expiringSoon = invRepo.findByBloodBankIdAndStatusAndExpiresAtBefore(
                bank.getId(), "AVAILABLE", LocalDate.now().plusDays(7));
        List<InstitutionEntities.BloodColdChainLog> coldLogs = coldRepo.findTop30ByBloodBankIdOrderByRecordedAtDesc(bank.getId());
        List<InstitutionEntities.BloodStockTransfer> transfers = transferRepo.findTop30ByFromBloodBankIdOrderByTransferredAtDesc(bank.getId());
        List<InstitutionEntities.BloodRecall> recalls = recallRepo.findByBloodBankIdOrderByInitiatedAtDesc(bank.getId());

        Map<String, Integer> stockSummary = new LinkedHashMap<>();
        for (InstitutionEntities.BloodInventory unit : inv) {
            if ("AVAILABLE".equals(unit.getStatus())) {
                stockSummary.merge(unit.getBloodGroup() + ":" + unit.getComponentCode(), unit.getUnitsAvailable(), Integer::sum);
            }
        }

        return ResponseEntity.ok(Map.of(
                "bloodBank", bank,
                "inventory", inv,
                "expiringSoon", expiringSoon,
                "coldChainLogs", coldLogs,
                "transfers", transfers,
                "recalls", recalls,
                "stockSummary", stockSummary
        ));
    }

    @PostMapping("/register")
    @PreAuthorize("hasRole('BLOOD_BANK')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodBank> register(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.BloodBank bank = bankRepo.findFirstByOwnerUserId(principal.userId())
                .orElseGet(InstitutionEntities.BloodBank::new);
        bank.setOwnerUserId(principal.userId());
        bank.setName(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("name"))));
        bank.setLicenseNumber(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("licenseNumber"))));
        bank.setAddress(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("address"))));
        bank.setCity(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("city"))));
        bank.setDistrict(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("district"))));
        bank.setState(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("state", "Telangana"))));
        bank.setPinCode(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("pinCode"))));
        bank.setContactPhone(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("contactPhone"))));
        bank.setGovernment(Boolean.parseBoolean(String.valueOf(body.getOrDefault("government", false))));
        bank.setVerificationStatus("PENDING_VERIFICATION");
        return ResponseEntity.ok(bankRepo.save(bank));
    }

    @PostMapping("/inventory")
    @PreAuthorize("hasRole('BLOOD_BANK')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodInventory> addUnit(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.BloodBank bank = bankRepo.findFirstByOwnerUserId(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Register blood bank first."));
        if (!"VERIFIED".equalsIgnoreCase(bank.getVerificationStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only licensed and verified blood banks can confirm public stock.");
        }

        String bagCode = PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("bagCode",
                "BAG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())));
        InstitutionEntities.BloodInventory item = new InstitutionEntities.BloodInventory();
        item.setBloodBankId(bank.getId());
        item.setBagCode(bagCode);
        item.setQrPayload("LIFEBLOOD-BAG|" + bank.getId() + "|" + bagCode);
        item.setBloodGroup(String.valueOf(body.get("bloodGroup")).toUpperCase());
        item.setComponentCode(String.valueOf(body.getOrDefault("componentCode", "WHOLE_BLOOD")).toUpperCase());
        item.setUnitsAvailable(Integer.parseInt(String.valueOf(body.getOrDefault("unitsAvailable", 1))));
        item.setCollectedAt(LocalDate.parse(String.valueOf(body.getOrDefault("collectedAt", LocalDate.now().toString()))));
        item.setExpiresAt(LocalDate.parse(String.valueOf(body.getOrDefault("expiresAt", LocalDate.now().plusDays(35).toString()))));
        item.setConfirmedByUserId(principal.userId());
        item.setLastConfirmedAt(Instant.now());
        item = invRepo.save(item);

        bank.setLastStockConfirmedAt(Instant.now());
        bankRepo.save(bank);
        return ResponseEntity.ok(item);
    }

    @PostMapping("/cold-chain")
    @PreAuthorize("hasRole('BLOOD_BANK')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodColdChainLog> logColdChain(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.BloodBank bank = bankRepo.findFirstByOwnerUserId(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Register blood bank first."));
        double temp = Double.parseDouble(String.valueOf(body.get("temperatureCelsius")));
        double min = Double.parseDouble(String.valueOf(body.getOrDefault("minAllowed", 2.0)));
        double max = Double.parseDouble(String.valueOf(body.getOrDefault("maxAllowed", 6.0)));

        InstitutionEntities.BloodColdChainLog logEntry = new InstitutionEntities.BloodColdChainLog();
        logEntry.setBloodBankId(bank.getId());
        logEntry.setStorageUnitCode(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("storageUnitCode", "FRIDGE-1"))));
        logEntry.setTemperatureCelsius(temp);
        logEntry.setMinAllowed(min);
        logEntry.setMaxAllowed(max);
        logEntry.setAlertTriggered(temp < min || temp > max);
        logEntry.setRecordedByUserId(principal.userId());
        return ResponseEntity.ok(coldRepo.save(logEntry));
    }

    @PostMapping("/inventory/{bagCode}/reserve")
    @PreAuthorize("hasAnyRole('BLOOD_BANK','HOSPITAL')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodInventory> reserveBag(
            @PathVariable String bagCode,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.BloodInventory item = invRepo.findByBagCode(bagCode)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Blood bag not found."));
        item.setStatus("RESERVED");
        if (body.get("requestId") != null) {
            item.setReservedForRequestId(Long.valueOf(String.valueOf(body.get("requestId"))));
        }
        return ResponseEntity.ok(invRepo.save(item));
    }

    @PostMapping("/transfers")
    @PreAuthorize("hasRole('BLOOD_BANK')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodStockTransfer> recordTransfer(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        InstitutionEntities.BloodBank bank = bankRepo.findFirstByOwnerUserId(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Register blood bank first."));
        String bagCode = String.valueOf(body.get("bagCode"));
        InstitutionEntities.BloodInventory item = invRepo.findByBagCode(bagCode)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Blood bag not found."));
        item.setStatus("TRANSFERRED");
        invRepo.save(item);

        InstitutionEntities.BloodStockTransfer tr = new InstitutionEntities.BloodStockTransfer();
        tr.setFromBloodBankId(bank.getId());
        if (body.get("toHospitalId") != null) tr.setToHospitalId(Long.valueOf(String.valueOf(body.get("toHospitalId"))));
        if (body.get("toBloodBankId") != null) tr.setToBloodBankId(Long.valueOf(String.valueOf(body.get("toBloodBankId"))));
        tr.setBagCode(bagCode);
        tr.setBloodGroup(item.getBloodGroup());
        tr.setComponentCode(item.getComponentCode());
        tr.setNotes(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("notes", ""))));
        return ResponseEntity.ok(transferRepo.save(tr));
    }

    @PostMapping("/recalls")
    @PreAuthorize("hasRole('BLOOD_BANK')")
    @Transactional
    public ResponseEntity<InstitutionEntities.BloodRecall> recallBag(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, String> body) {
        InstitutionEntities.BloodBank bank = bankRepo.findFirstByOwnerUserId(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Register blood bank first."));
        String bagCode = body.get("bagCode");
        invRepo.findByBagCode(bagCode).ifPresent(item -> {
            item.setStatus("RECALLED");
            invRepo.save(item);
        });
        InstitutionEntities.BloodRecall recall = new InstitutionEntities.BloodRecall();
        recall.setBloodBankId(bank.getId());
        recall.setBagCode(bagCode);
        recall.setReason(PrivacyMaskUtils.sanitizeText(body.get("reason")));
        recall.setInitiatedByUserId(principal.userId());
        auditService.record(principal.userId(), "BLOOD_BANK", "BLOOD_BAG_RECALLED",
                "BLOOD_INVENTORY", bagCode, recall.getReason(), null, "ALERT");
        return ResponseEntity.ok(recallRepo.save(recall));
    }
}

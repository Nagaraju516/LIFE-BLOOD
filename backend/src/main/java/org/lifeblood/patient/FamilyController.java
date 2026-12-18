package org.lifeblood.patient;

import org.lifeblood.auth.AuthPrincipal;
import org.lifeblood.common.ApiException;
import org.lifeblood.common.PrivacyMaskUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/family")
public class FamilyController {

    private final FamilyRepositories.CaregiverRepository caregiverRepo;
    private final FamilyRepositories.PatientRepository patientRepo;
    private final FamilyRepositories.EmergencyContactRepository contactRepo;

    public FamilyController(
            FamilyRepositories.CaregiverRepository caregiverRepo,
            FamilyRepositories.PatientRepository patientRepo,
            FamilyRepositories.EmergencyContactRepository contactRepo) {
        this.caregiverRepo = caregiverRepo;
        this.patientRepo = patientRepo;
        this.contactRepo = contactRepo;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(@AuthenticationPrincipal AuthPrincipal principal) {
        FamilyEntities.Caregiver caregiver = caregiverRepo.findByUserId(principal.userId()).orElse(null);
        List<FamilyEntities.Patient> patients = patientRepo.findByOwnerUserIdOrderByCreatedAtDesc(principal.userId());
        List<FamilyEntities.EmergencyContact> contacts = contactRepo.findByUserId(principal.userId());
        return ResponseEntity.ok(Map.of(
                "caregiver", caregiver == null ? Map.of() : caregiver,
                "patients", patients,
                "emergencyContacts", contacts
        ));
    }

    @PostMapping("/caregiver")
    @Transactional
    public ResponseEntity<FamilyEntities.Caregiver> upsertCaregiver(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        boolean consent = Boolean.parseBoolean(String.valueOf(body.getOrDefault("consentGranted", false)));
        if (!consent) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Explicit family caregiver consent is required.");
        }
        FamilyEntities.Caregiver cg = caregiverRepo.findByUserId(principal.userId()).orElseGet(() -> {
            FamilyEntities.Caregiver c = new FamilyEntities.Caregiver();
            c.setUserId(principal.userId());
            return c;
        });
        cg.setFamilyGroupName(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("familyGroupName", "My Family Group"))));
        cg.setConsentGranted(true);
        return ResponseEntity.ok(caregiverRepo.save(cg));
    }

    @PostMapping("/patients")
    @Transactional
    public ResponseEntity<FamilyEntities.Patient> addPatient(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        FamilyEntities.Caregiver cg = caregiverRepo.findByUserId(principal.userId()).orElse(null);
        FamilyEntities.Patient p = new FamilyEntities.Patient();
        p.setOwnerUserId(principal.userId());
        if (cg != null) p.setCaregiverId(cg.getId());
        p.setPatientName(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("patientName"))));
        if (body.get("age") != null && !String.valueOf(body.get("age")).isBlank()) {
            p.setAge(Integer.valueOf(String.valueOf(body.get("age"))));
        }
        p.setGender(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("gender", ""))));
        p.setBloodGroup(String.valueOf(body.getOrDefault("bloodGroup", "O_POS")));
        p.setMedicalNotes(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("medicalNotes", ""))));
        p.setPrivacyShareWithFamily(Boolean.parseBoolean(String.valueOf(body.getOrDefault("privacyShareWithFamily", true))));
        return ResponseEntity.ok(patientRepo.save(p));
    }

    @PostMapping("/contacts")
    @Transactional
    public ResponseEntity<FamilyEntities.EmergencyContact> addEmergencyContact(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body) {
        FamilyEntities.EmergencyContact ec = new FamilyEntities.EmergencyContact();
        ec.setUserId(principal.userId());
        ec.setContactName(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("contactName"))));
        ec.setRelationship(PrivacyMaskUtils.sanitizeText(String.valueOf(body.getOrDefault("relationship", "Family"))));
        ec.setPhone(PrivacyMaskUtils.sanitizeText(String.valueOf(body.get("phone"))));
        ec.setNotifyOnSos(Boolean.parseBoolean(String.valueOf(body.getOrDefault("notifyOnSos", true))));
        return ResponseEntity.ok(contactRepo.save(ec));
    }

    @DeleteMapping("/contacts/{id}")
    @Transactional
    public ResponseEntity<Void> deleteContact(@AuthenticationPrincipal AuthPrincipal principal, @PathVariable Long id) {
        FamilyEntities.EmergencyContact ec = contactRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Contact not found"));
        if (!ec.getUserId().equals(principal.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not allowed");
        }
        contactRepo.delete(ec);
        return ResponseEntity.noContent().build();
    }
}

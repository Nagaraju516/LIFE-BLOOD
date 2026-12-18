package org.lifeblood.patient;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FamilyRepositories {
    interface CaregiverRepository extends JpaRepository<FamilyEntities.Caregiver, Long> {
        Optional<FamilyEntities.Caregiver> findByUserId(Long userId);
    }

    interface PatientRepository extends JpaRepository<FamilyEntities.Patient, Long> {
        List<FamilyEntities.Patient> findByOwnerUserIdOrderByCreatedAtDesc(Long ownerUserId);
    }

    interface EmergencyContactRepository extends JpaRepository<FamilyEntities.EmergencyContact, Long> {
        List<FamilyEntities.EmergencyContact> findByUserId(Long userId);
    }
}

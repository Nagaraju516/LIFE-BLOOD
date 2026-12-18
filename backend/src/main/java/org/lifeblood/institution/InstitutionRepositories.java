package org.lifeblood.institution;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface InstitutionRepositories {
    interface HospitalRepository extends JpaRepository<InstitutionEntities.Hospital, Long> {
        List<InstitutionEntities.Hospital> findByVerificationStatusOrderByNameAsc(String status);
        Optional<InstitutionEntities.Hospital> findFirstByOwnerUserId(Long ownerUserId);
        long countByVerificationStatus(String status);
    }

    interface HospitalBranchRepository extends JpaRepository<InstitutionEntities.HospitalBranch, Long> {
        List<InstitutionEntities.HospitalBranch> findByHospitalId(Long hospitalId);
    }

    interface HospitalStaffRepository extends JpaRepository<InstitutionEntities.HospitalStaff, Long> {
        List<InstitutionEntities.HospitalStaff> findByHospitalId(Long hospitalId);
        Optional<InstitutionEntities.HospitalStaff> findByUserId(Long userId);
    }

    interface BloodBankRepository extends JpaRepository<InstitutionEntities.BloodBank, Long> {
        List<InstitutionEntities.BloodBank> findByVerificationStatusOrderByNameAsc(String status);
        Optional<InstitutionEntities.BloodBank> findFirstByOwnerUserId(Long ownerUserId);
        long countByVerificationStatus(String status);
    }

    interface BloodInventoryRepository extends JpaRepository<InstitutionEntities.BloodInventory, Long> {
        List<InstitutionEntities.BloodInventory> findByBloodBankIdOrderByExpiresAtAsc(Long bloodBankId);
        Optional<InstitutionEntities.BloodInventory> findByBagCode(String bagCode);
        List<InstitutionEntities.BloodInventory> findByBloodBankIdAndStatusAndExpiresAtBefore(
                Long bloodBankId, String status, LocalDate date);
    }

    interface BloodColdChainLogRepository extends JpaRepository<InstitutionEntities.BloodColdChainLog, Long> {
        List<InstitutionEntities.BloodColdChainLog> findTop30ByBloodBankIdOrderByRecordedAtDesc(Long bloodBankId);
    }

    interface BloodStockTransferRepository extends JpaRepository<InstitutionEntities.BloodStockTransfer, Long> {
        List<InstitutionEntities.BloodStockTransfer> findTop30ByFromBloodBankIdOrderByTransferredAtDesc(Long bloodBankId);
    }

    interface BloodRecallRepository extends JpaRepository<InstitutionEntities.BloodRecall, Long> {
        List<InstitutionEntities.BloodRecall> findByBloodBankIdOrderByInitiatedAtDesc(Long bloodBankId);
    }
}

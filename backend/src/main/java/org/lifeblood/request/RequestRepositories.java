package org.lifeblood.request;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RequestRepositories {
    interface BloodRequestRepository extends JpaRepository<RequestEntities.BloodRequest, Long> {
        Optional<RequestEntities.BloodRequest> findByTrackingCode(String trackingCode);
        Optional<RequestEntities.BloodRequest> findByQrToken(String qrToken);
        List<RequestEntities.BloodRequest> findByRequesterUserIdOrderByCreatedAtDesc(Long userId);
        List<RequestEntities.BloodRequest> findByStatusInOrderByCreatedAtDesc(List<String> statuses);
        List<RequestEntities.BloodRequest> findTop50ByOrderByCreatedAtDesc();
        List<RequestEntities.BloodRequest> findByBloodGroupAndHospitalNameIgnoreCaseAndStatusIn(
                String bloodGroup, String hospitalName, List<String> statuses);
        long countByStatus(String status);
    }

    interface RequestStatusHistoryRepository extends JpaRepository<RequestEntities.RequestStatusHistory, Long> {
        List<RequestEntities.RequestStatusHistory> findByRequestIdOrderByCreatedAtAsc(Long requestId);
    }

    interface EmergencyCaseRepository extends JpaRepository<RequestEntities.EmergencyCase, Long> {
        Optional<RequestEntities.EmergencyCase> findByRequestId(Long requestId);
    }

    interface DonorMatchRepository extends JpaRepository<RequestEntities.DonorMatch, Long> {
        List<RequestEntities.DonorMatch> findByRequestIdOrderByMatchScoreDesc(Long requestId);
        Optional<RequestEntities.DonorMatch> findByRequestIdAndDonorUserId(Long requestId, Long donorUserId);
    }
}

package org.lifeblood.request;

import jakarta.persistence.*;
import java.time.Instant;

public class RequestEntities {

    @Entity
    @Table(name = "blood_requests")
    public static class BloodRequest {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false, unique = true)
        private String trackingCode;

        @Column(nullable = false, unique = true)
        private String qrToken;

        private Long requesterUserId;
        private Long patientId;
        @Column(nullable = false)
        private String patientDisplayName;
        @Column(nullable = false)
        private String contactPhone;
        @Column(nullable = false)
        private String bloodGroup;
        @Column(nullable = false)
        private String componentCode = "WHOLE_BLOOD";
        private int unitsRequired = 1;
        @Column(nullable = false)
        private String priority = "NORMAL";
        @Column(nullable = false)
        private String status = "PENDING_VERIFICATION";
        @Column(nullable = false)
        private String clinicalCrossMatchStatus = "NOT_STARTED";
        private Long hospitalId;
        @Column(nullable = false)
        private String hospitalName;
        @Column(nullable = false)
        private String city;
        @Column(nullable = false)
        private String district;
        private String pinCode;
        private Double latitude;
        private Double longitude;
        @Column(nullable = false)
        private Instant requiredBy;
        private boolean isSosUnauthenticated = false;
        private boolean isNightRequest = false;
        private Long duplicateOfRequestId;
        private String notes;
        private Long verifiedByHospitalUserId;
        private Instant verifiedAt;
        private Instant completedAt;
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public String getTrackingCode() { return trackingCode; }
        public void setTrackingCode(String trackingCode) { this.trackingCode = trackingCode; }
        public String getQrToken() { return qrToken; }
        public void setQrToken(String qrToken) { this.qrToken = qrToken; }
        public Long getRequesterUserId() { return requesterUserId; }
        public void setRequesterUserId(Long requesterUserId) { this.requesterUserId = requesterUserId; }
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        public String getPatientDisplayName() { return patientDisplayName; }
        public void setPatientDisplayName(String patientDisplayName) { this.patientDisplayName = patientDisplayName; }
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
        public String getComponentCode() { return componentCode; }
        public void setComponentCode(String componentCode) { this.componentCode = componentCode; }
        public int getUnitsRequired() { return unitsRequired; }
        public void setUnitsRequired(int unitsRequired) { this.unitsRequired = unitsRequired; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getClinicalCrossMatchStatus() { return clinicalCrossMatchStatus; }
        public void setClinicalCrossMatchStatus(String clinicalCrossMatchStatus) { this.clinicalCrossMatchStatus = clinicalCrossMatchStatus; }
        public Long getHospitalId() { return hospitalId; }
        public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
        public String getHospitalName() { return hospitalName; }
        public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getPinCode() { return pinCode; }
        public void setPinCode(String pinCode) { this.pinCode = pinCode; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public Instant getRequiredBy() { return requiredBy; }
        public void setRequiredBy(Instant requiredBy) { this.requiredBy = requiredBy; }
        public boolean isSosUnauthenticated() { return isSosUnauthenticated; }
        public void setSosUnauthenticated(boolean sosUnauthenticated) { isSosUnauthenticated = sosUnauthenticated; }
        public boolean isNightRequest() { return isNightRequest; }
        public void setNightRequest(boolean nightRequest) { isNightRequest = nightRequest; }
        public Long getDuplicateOfRequestId() { return duplicateOfRequestId; }
        public void setDuplicateOfRequestId(Long duplicateOfRequestId) { this.duplicateOfRequestId = duplicateOfRequestId; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public Long getVerifiedByHospitalUserId() { return verifiedByHospitalUserId; }
        public void setVerifiedByHospitalUserId(Long verifiedByHospitalUserId) { this.verifiedByHospitalUserId = verifiedByHospitalUserId; }
        public Instant getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
        public Instant getCompletedAt() { return completedAt; }
        public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
        public Instant getCreatedAt() { return createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "request_status_history")
    public static class RequestStatusHistory {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long requestId;
        private String previousStatus;
        @Column(nullable = false)
        private String newStatus;
        private Long changedByUserId;
        private String remarks;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public String getPreviousStatus() { return previousStatus; }
        public void setPreviousStatus(String previousStatus) { this.previousStatus = previousStatus; }
        public String getNewStatus() { return newStatus; }
        public void setNewStatus(String newStatus) { this.newStatus = newStatus; }
        public Long getChangedByUserId() { return changedByUserId; }
        public void setChangedByUserId(Long changedByUserId) { this.changedByUserId = changedByUserId; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "emergency_cases")
    public static class EmergencyCase {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, unique = true)
        private Long requestId;
        @Column(nullable = false)
        private String sosConfirmationToken;
        private int escalationLevel = 1;
        private boolean locationConsentGranted = false;
        private boolean confirmedHospitalAck = false;
        private int confirmedDonorCount = 0;
        private Instant closedAt;
        private String closureNotes;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public String getSosConfirmationToken() { return sosConfirmationToken; }
        public void setSosConfirmationToken(String sosConfirmationToken) { this.sosConfirmationToken = sosConfirmationToken; }
        public int getEscalationLevel() { return escalationLevel; }
        public void setEscalationLevel(int escalationLevel) { this.escalationLevel = escalationLevel; }
        public boolean isLocationConsentGranted() { return locationConsentGranted; }
        public void setLocationConsentGranted(boolean locationConsentGranted) { this.locationConsentGranted = locationConsentGranted; }
        public boolean isConfirmedHospitalAck() { return confirmedHospitalAck; }
        public void setConfirmedHospitalAck(boolean confirmedHospitalAck) { this.confirmedHospitalAck = confirmedHospitalAck; }
        public int getConfirmedDonorCount() { return confirmedDonorCount; }
        public void setConfirmedDonorCount(int confirmedDonorCount) { this.confirmedDonorCount = confirmedDonorCount; }
        public Instant getClosedAt() { return closedAt; }
        public void setClosedAt(Instant closedAt) { this.closedAt = closedAt; }
        public String getClosureNotes() { return closureNotes; }
        public void setClosureNotes(String closureNotes) { this.closureNotes = closureNotes; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "donor_matches")
    public static class DonorMatch {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long requestId;
        private Long donorUserId;
        private int matchScore;
        private Double distanceKm;
        private String matchStatus = "SUGGESTED";
        private String notificationStatus = "PENDING";
        private String donorResponse = "NO_RESPONSE";
        private Instant respondedAt;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public Long getDonorUserId() { return donorUserId; }
        public void setDonorUserId(Long donorUserId) { this.donorUserId = donorUserId; }
        public int getMatchScore() { return matchScore; }
        public void setMatchScore(int matchScore) { this.matchScore = matchScore; }
        public Double getDistanceKm() { return distanceKm; }
        public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }
        public String getMatchStatus() { return matchStatus; }
        public void setMatchStatus(String matchStatus) { this.matchStatus = matchStatus; }
        public String getNotificationStatus() { return notificationStatus; }
        public void setNotificationStatus(String notificationStatus) { this.notificationStatus = notificationStatus; }
        public String getDonorResponse() { return donorResponse; }
        public void setDonorResponse(String donorResponse) { this.donorResponse = donorResponse; }
        public Instant getRespondedAt() { return respondedAt; }
        public void setRespondedAt(Instant respondedAt) { this.respondedAt = respondedAt; }
        public Instant getCreatedAt() { return createdAt; }
    }
}

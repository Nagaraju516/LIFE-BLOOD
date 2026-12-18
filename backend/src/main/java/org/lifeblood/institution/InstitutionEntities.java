package org.lifeblood.institution;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

public class InstitutionEntities {

    @Entity
    @Table(name = "hospitals")
    public static class Hospital {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long ownerUserId;
        @Column(nullable = false)
        private String name;
        @Column(nullable = false, unique = true)
        private String registrationNumber;
        private Long licenseDocumentId;
        @Column(nullable = false)
        private String verificationStatus = "PENDING_VERIFICATION";
        private Long verifiedByUserId;
        private Instant verifiedAt;
        @Column(nullable = false)
        private String address;
        @Column(nullable = false)
        private String city;
        @Column(nullable = false)
        private String district;
        @Column(nullable = false)
        private String state;
        @Column(nullable = false)
        private String pinCode;
        private Double latitude;
        private Double longitude;
        @Column(nullable = false)
        private String emergencyPhone;
        private boolean isGovernment = false;
        private Instant createdAt = Instant.now();
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public Long getOwnerUserId() { return ownerUserId; }
        public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getRegistrationNumber() { return registrationNumber; }
        public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
        public Long getLicenseDocumentId() { return licenseDocumentId; }
        public void setLicenseDocumentId(Long licenseDocumentId) { this.licenseDocumentId = licenseDocumentId; }
        public String getVerificationStatus() { return verificationStatus; }
        public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
        public Long getVerifiedByUserId() { return verifiedByUserId; }
        public void setVerifiedByUserId(Long verifiedByUserId) { this.verifiedByUserId = verifiedByUserId; }
        public Instant getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPinCode() { return pinCode; }
        public void setPinCode(String pinCode) { this.pinCode = pinCode; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public String getEmergencyPhone() { return emergencyPhone; }
        public void setEmergencyPhone(String emergencyPhone) { this.emergencyPhone = emergencyPhone; }
        public boolean isGovernment() { return isGovernment; }
        public void setGovernment(boolean government) { isGovernment = government; }
        public Instant getCreatedAt() { return createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "hospital_branches")
    public static class HospitalBranch {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long hospitalId;
        private String branchName;
        private String address;
        private String city;
        private String district;
        private String pinCode;
        private String contactPhone;

        public Long getId() { return id; }
        public Long getHospitalId() { return hospitalId; }
        public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
        public String getBranchName() { return branchName; }
        public void setBranchName(String branchName) { this.branchName = branchName; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getPinCode() { return pinCode; }
        public void setPinCode(String pinCode) { this.pinCode = pinCode; }
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    }

    @Entity
    @Table(name = "hospital_staff")
    public static class HospitalStaff {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long hospitalId;
        private Long userId;
        private String staffRole;
        private String licenseId;
        private boolean authorizedClinicalUpdates = false;
        private boolean active = true;

        public Long getId() { return id; }
        public Long getHospitalId() { return hospitalId; }
        public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getStaffRole() { return staffRole; }
        public void setStaffRole(String staffRole) { this.staffRole = staffRole; }
        public String getLicenseId() { return licenseId; }
        public void setLicenseId(String licenseId) { this.licenseId = licenseId; }
        public boolean isAuthorizedClinicalUpdates() { return authorizedClinicalUpdates; }
        public void setAuthorizedClinicalUpdates(boolean authorizedClinicalUpdates) { this.authorizedClinicalUpdates = authorizedClinicalUpdates; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    @Entity
    @Table(name = "blood_banks")
    public static class BloodBank {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long ownerUserId;
        @Column(nullable = false)
        private String name;
        @Column(nullable = false, unique = true)
        private String licenseNumber;
        private Long licenseDocumentId;
        @Column(nullable = false)
        private String verificationStatus = "PENDING_VERIFICATION";
        private Long verifiedByUserId;
        private Instant verifiedAt;
        private boolean isGovernment = false;
        @Column(nullable = false)
        private String address;
        @Column(nullable = false)
        private String city;
        @Column(nullable = false)
        private String district;
        @Column(nullable = false)
        private String state;
        @Column(nullable = false)
        private String pinCode;
        private Double latitude;
        private Double longitude;
        @Column(nullable = false)
        private String contactPhone;
        private Instant lastStockConfirmedAt;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getOwnerUserId() { return ownerUserId; }
        public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getLicenseNumber() { return licenseNumber; }
        public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }
        public Long getLicenseDocumentId() { return licenseDocumentId; }
        public void setLicenseDocumentId(Long licenseDocumentId) { this.licenseDocumentId = licenseDocumentId; }
        public String getVerificationStatus() { return verificationStatus; }
        public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
        public Long getVerifiedByUserId() { return verifiedByUserId; }
        public void setVerifiedByUserId(Long verifiedByUserId) { this.verifiedByUserId = verifiedByUserId; }
        public Instant getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
        public boolean isGovernment() { return isGovernment; }
        public void setGovernment(boolean government) { isGovernment = government; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPinCode() { return pinCode; }
        public void setPinCode(String pinCode) { this.pinCode = pinCode; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        public Instant getLastStockConfirmedAt() { return lastStockConfirmedAt; }
        public void setLastStockConfirmedAt(Instant lastStockConfirmedAt) { this.lastStockConfirmedAt = lastStockConfirmedAt; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "blood_inventory")
    public static class BloodInventory {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long bloodBankId;
        @Column(nullable = false, unique = true)
        private String bagCode;
        @Column(nullable = false)
        private String qrPayload;
        @Column(nullable = false)
        private String bloodGroup;
        @Column(nullable = false)
        private String componentCode;
        private int unitsAvailable = 1;
        @Column(nullable = false)
        private String status = "AVAILABLE";
        private LocalDate collectedAt;
        private LocalDate expiresAt;
        private Long reservedForRequestId;
        private Long confirmedByUserId;
        private Instant lastConfirmedAt = Instant.now();

        public Long getId() { return id; }
        public Long getBloodBankId() { return bloodBankId; }
        public void setBloodBankId(Long bloodBankId) { this.bloodBankId = bloodBankId; }
        public String getBagCode() { return bagCode; }
        public void setBagCode(String bagCode) { this.bagCode = bagCode; }
        public String getQrPayload() { return qrPayload; }
        public void setQrPayload(String qrPayload) { this.qrPayload = qrPayload; }
        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
        public String getComponentCode() { return componentCode; }
        public void setComponentCode(String componentCode) { this.componentCode = componentCode; }
        public int getUnitsAvailable() { return unitsAvailable; }
        public void setUnitsAvailable(int unitsAvailable) { this.unitsAvailable = unitsAvailable; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public LocalDate getCollectedAt() { return collectedAt; }
        public void setCollectedAt(LocalDate collectedAt) { this.collectedAt = collectedAt; }
        public LocalDate getExpiresAt() { return expiresAt; }
        public void setExpiresAt(LocalDate expiresAt) { this.expiresAt = expiresAt; }
        public Long getReservedForRequestId() { return reservedForRequestId; }
        public void setReservedForRequestId(Long reservedForRequestId) { this.reservedForRequestId = reservedForRequestId; }
        public Long getConfirmedByUserId() { return confirmedByUserId; }
        public void setConfirmedByUserId(Long confirmedByUserId) { this.confirmedByUserId = confirmedByUserId; }
        public Instant getLastConfirmedAt() { return lastConfirmedAt; }
        public void setLastConfirmedAt(Instant lastConfirmedAt) { this.lastConfirmedAt = lastConfirmedAt; }
    }

    @Entity
    @Table(name = "blood_cold_chain_logs")
    public static class BloodColdChainLog {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long bloodBankId;
        private String storageUnitCode;
        private double temperatureCelsius;
        private double minAllowed = 2.0;
        private double maxAllowed = 6.0;
        private boolean alertTriggered = false;
        private Long recordedByUserId;
        private Instant recordedAt = Instant.now();

        public Long getId() { return id; }
        public Long getBloodBankId() { return bloodBankId; }
        public void setBloodBankId(Long bloodBankId) { this.bloodBankId = bloodBankId; }
        public String getStorageUnitCode() { return storageUnitCode; }
        public void setStorageUnitCode(String storageUnitCode) { this.storageUnitCode = storageUnitCode; }
        public double getTemperatureCelsius() { return temperatureCelsius; }
        public void setTemperatureCelsius(double temperatureCelsius) { this.temperatureCelsius = temperatureCelsius; }
        public double getMinAllowed() { return minAllowed; }
        public void setMinAllowed(double minAllowed) { this.minAllowed = minAllowed; }
        public double getMaxAllowed() { return maxAllowed; }
        public void setMaxAllowed(double maxAllowed) { this.maxAllowed = maxAllowed; }
        public boolean isAlertTriggered() { return alertTriggered; }
        public void setAlertTriggered(boolean alertTriggered) { this.alertTriggered = alertTriggered; }
        public Long getRecordedByUserId() { return recordedByUserId; }
        public void setRecordedByUserId(Long recordedByUserId) { this.recordedByUserId = recordedByUserId; }
        public Instant getRecordedAt() { return recordedAt; }
    }

    @Entity
    @Table(name = "blood_stock_transfers")
    public static class BloodStockTransfer {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long fromBloodBankId;
        private Long toBloodBankId;
        private Long toHospitalId;
        private String bagCode;
        private String bloodGroup;
        private String componentCode;
        private String transferStatus = "COMPLETED";
        private String notes;
        private Instant transferredAt = Instant.now();

        public Long getId() { return id; }
        public Long getFromBloodBankId() { return fromBloodBankId; }
        public void setFromBloodBankId(Long fromBloodBankId) { this.fromBloodBankId = fromBloodBankId; }
        public Long getToBloodBankId() { return toBloodBankId; }
        public void setToBloodBankId(Long toBloodBankId) { this.toBloodBankId = toBloodBankId; }
        public Long getToHospitalId() { return toHospitalId; }
        public void setToHospitalId(Long toHospitalId) { this.toHospitalId = toHospitalId; }
        public String getBagCode() { return bagCode; }
        public void setBagCode(String bagCode) { this.bagCode = bagCode; }
        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
        public String getComponentCode() { return componentCode; }
        public void setComponentCode(String componentCode) { this.componentCode = componentCode; }
        public String getTransferStatus() { return transferStatus; }
        public void setTransferStatus(String transferStatus) { this.transferStatus = transferStatus; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public Instant getTransferredAt() { return transferredAt; }
    }

    @Entity
    @Table(name = "blood_recalls")
    public static class BloodRecall {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long bloodBankId;
        private String bagCode;
        private String reason;
        private String recallStatus = "OPEN";
        private Long initiatedByUserId;
        private Instant initiatedAt = Instant.now();

        public Long getId() { return id; }
        public Long getBloodBankId() { return bloodBankId; }
        public void setBloodBankId(Long bloodBankId) { this.bloodBankId = bloodBankId; }
        public String getBagCode() { return bagCode; }
        public void setBagCode(String bagCode) { this.bagCode = bagCode; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public String getRecallStatus() { return recallStatus; }
        public void setRecallStatus(String recallStatus) { this.recallStatus = recallStatus; }
        public Long getInitiatedByUserId() { return initiatedByUserId; }
        public void setInitiatedByUserId(Long initiatedByUserId) { this.initiatedByUserId = initiatedByUserId; }
        public Instant getInitiatedAt() { return initiatedAt; }
    }
}

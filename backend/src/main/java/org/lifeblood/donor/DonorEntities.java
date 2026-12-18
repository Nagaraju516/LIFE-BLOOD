package org.lifeblood.donor;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

public class DonorEntities {

    @Entity
    @Table(name = "donor_availability")
    public static class DonorAvailability {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long donorUserId;
        private LocalDate availableDate;
        private boolean isAvailable = true;
        private boolean nightSlotEnabled = false;
        private String customStartTime;
        private String customEndTime;
        private String notes;

        public Long getId() { return id; }
        public Long getDonorUserId() { return donorUserId; }
        public void setDonorUserId(Long donorUserId) { this.donorUserId = donorUserId; }
        public LocalDate getAvailableDate() { return availableDate; }
        public void setAvailableDate(LocalDate availableDate) { this.availableDate = availableDate; }
        public boolean isAvailable() { return isAvailable; }
        public void setAvailable(boolean available) { isAvailable = available; }
        public boolean isNightSlotEnabled() { return nightSlotEnabled; }
        public void setNightSlotEnabled(boolean nightSlotEnabled) { this.nightSlotEnabled = nightSlotEnabled; }
        public String getCustomStartTime() { return customStartTime; }
        public void setCustomStartTime(String customStartTime) { this.customStartTime = customStartTime; }
        public String getCustomEndTime() { return customEndTime; }
        public void setCustomEndTime(String customEndTime) { this.customEndTime = customEndTime; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    @Entity
    @Table(name = "donor_blocks")
    public static class DonorBlock {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long reporterUserId;
        private Long blockedDonorUserId;
        private String reason;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getReporterUserId() { return reporterUserId; }
        public void setReporterUserId(Long reporterUserId) { this.reporterUserId = reporterUserId; }
        public Long getBlockedDonorUserId() { return blockedDonorUserId; }
        public void setBlockedDonorUserId(Long blockedDonorUserId) { this.blockedDonorUserId = blockedDonorUserId; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "donation_appointments")
    public static class DonationAppointment {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long donorUserId;
        private Long hospitalId;
        private Long bloodBankId;
        private Instant scheduledAt;
        private String status = "SCHEDULED";
        private String notes;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getDonorUserId() { return donorUserId; }
        public void setDonorUserId(Long donorUserId) { this.donorUserId = donorUserId; }
        public Long getHospitalId() { return hospitalId; }
        public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
        public Long getBloodBankId() { return bloodBankId; }
        public void setBloodBankId(Long bloodBankId) { this.bloodBankId = bloodBankId; }
        public Instant getScheduledAt() { return scheduledAt; }
        public void setScheduledAt(Instant scheduledAt) { this.scheduledAt = scheduledAt; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "donation_records")
    public static class DonationRecord {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long donorUserId;
        private Long requestId;
        private Long hospitalId;
        private Long bloodBankId;
        private String bloodGroup;
        private String componentCode = "WHOLE_BLOOD";
        private int unitsDonated = 1;
        private Long verifiedByUserId;
        private Instant donatedAt = Instant.now();
        @Column(unique = true)
        private String certificateCode;

        public Long getId() { return id; }
        public Long getDonorUserId() { return donorUserId; }
        public void setDonorUserId(Long donorUserId) { this.donorUserId = donorUserId; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public Long getHospitalId() { return hospitalId; }
        public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
        public Long getBloodBankId() { return bloodBankId; }
        public void setBloodBankId(Long bloodBankId) { this.bloodBankId = bloodBankId; }
        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
        public String getComponentCode() { return componentCode; }
        public void setComponentCode(String componentCode) { this.componentCode = componentCode; }
        public int getUnitsDonated() { return unitsDonated; }
        public void setUnitsDonated(int unitsDonated) { this.unitsDonated = unitsDonated; }
        public Long getVerifiedByUserId() { return verifiedByUserId; }
        public void setVerifiedByUserId(Long verifiedByUserId) { this.verifiedByUserId = verifiedByUserId; }
        public Instant getDonatedAt() { return donatedAt; }
        public String getCertificateCode() { return certificateCode; }
        public void setCertificateCode(String certificateCode) { this.certificateCode = certificateCode; }
    }
}

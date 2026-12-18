package org.lifeblood.patient;

import jakarta.persistence.*;
import java.time.Instant;

public class FamilyEntities {

    @Entity
    @Table(name = "caregivers")
    public static class Caregiver {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, unique = true)
        private Long userId;
        private String familyGroupName;
        private boolean consentGranted = false;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getFamilyGroupName() { return familyGroupName; }
        public void setFamilyGroupName(String familyGroupName) { this.familyGroupName = familyGroupName; }
        public boolean isConsentGranted() { return consentGranted; }
        public void setConsentGranted(boolean consentGranted) { this.consentGranted = consentGranted; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "patients")
    public static class Patient {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long ownerUserId;
        private Long caregiverId;
        private String patientName;
        private Integer age;
        private String gender;
        private String bloodGroup;
        private String medicalNotes;
        private Long primaryHospitalId;
        private boolean privacyShareWithFamily = true;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getOwnerUserId() { return ownerUserId; }
        public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
        public Long getCaregiverId() { return caregiverId; }
        public void setCaregiverId(Long caregiverId) { this.caregiverId = caregiverId; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getBloodGroup() { return bloodGroup; }
        public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
        public String getMedicalNotes() { return medicalNotes; }
        public void setMedicalNotes(String medicalNotes) { this.medicalNotes = medicalNotes; }
        public Long getPrimaryHospitalId() { return primaryHospitalId; }
        public void setPrimaryHospitalId(Long primaryHospitalId) { this.primaryHospitalId = primaryHospitalId; }
        public boolean isPrivacyShareWithFamily() { return privacyShareWithFamily; }
        public void setPrivacyShareWithFamily(boolean privacyShareWithFamily) { this.privacyShareWithFamily = privacyShareWithFamily; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "emergency_contacts")
    public static class EmergencyContact {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long userId;
        private String contactName;
        private String relationship;
        private String phone;
        private boolean notifyOnSos = true;

        public Long getId() { return id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getContactName() { return contactName; }
        public void setContactName(String contactName) { this.contactName = contactName; }
        public String getRelationship() { return relationship; }
        public void setRelationship(String relationship) { this.relationship = relationship; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public boolean isNotifyOnSos() { return notifyOnSos; }
        public void setNotifyOnSos(boolean notifyOnSos) { this.notifyOnSos = notifyOnSos; }
    }
}

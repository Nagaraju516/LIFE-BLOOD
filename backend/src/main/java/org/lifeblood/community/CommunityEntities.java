package org.lifeblood.community;

import jakarta.persistence.*;
import java.time.Instant;

public class CommunityEntities {

    @Entity
    @Table(name = "ngos")
    public static class Ngo {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long ownerUserId;
        private String name;
        @Column(unique = true)
        private String registrationId;
        private String verificationStatus = "PENDING_VERIFICATION";
        private Long verifiedByUserId;
        private Instant verifiedAt;
        private String district;
        private String state;
        private String contactPhone;
        private String focusArea;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getOwnerUserId() { return ownerUserId; }
        public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getRegistrationId() { return registrationId; }
        public void setRegistrationId(String registrationId) { this.registrationId = registrationId; }
        public String getVerificationStatus() { return verificationStatus; }
        public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
        public Long getVerifiedByUserId() { return verifiedByUserId; }
        public void setVerifiedByUserId(Long verifiedByUserId) { this.verifiedByUserId = verifiedByUserId; }
        public Instant getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getContactPhone() { return contactPhone; }
        public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
        public String getFocusArea() { return focusArea; }
        public void setFocusArea(String focusArea) { this.focusArea = focusArea; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "volunteers")
    public static class Volunteer {
        @Id
        private Long userId;
        private String networkLevel = "VILLAGE";
        private String groupName;
        private Long ngoId;
        private String district;
        private String mandal;
        private String villageOrWard;
        private boolean nightAvailable = false;
        private int shiftsCompleted = 0;
        private String badgeTitle = "Community Helper";
        private boolean verified = false;

        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getNetworkLevel() { return networkLevel; }
        public void setNetworkLevel(String networkLevel) { this.networkLevel = networkLevel; }
        public String getGroupName() { return groupName; }
        public void setGroupName(String groupName) { this.groupName = groupName; }
        public Long getNgoId() { return ngoId; }
        public void setNgoId(Long ngoId) { this.ngoId = ngoId; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getMandal() { return mandal; }
        public void setMandal(String mandal) { this.mandal = mandal; }
        public String getVillageOrWard() { return villageOrWard; }
        public void setVillageOrWard(String villageOrWard) { this.villageOrWard = villageOrWard; }
        public boolean isNightAvailable() { return nightAvailable; }
        public void setNightAvailable(boolean nightAvailable) { this.nightAvailable = nightAvailable; }
        public int getShiftsCompleted() { return shiftsCompleted; }
        public void setShiftsCompleted(int shiftsCompleted) { this.shiftsCompleted = shiftsCompleted; }
        public String getBadgeTitle() { return badgeTitle; }
        public void setBadgeTitle(String badgeTitle) { this.badgeTitle = badgeTitle; }
        public boolean isVerified() { return verified; }
        public void setVerified(boolean verified) { this.verified = verified; }
    }

    @Entity
    @Table(name = "donation_campaigns")
    public static class DonationCampaign {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long organizerUserId;
        private Long ngoId;
        private String title;
        private String campaignType = "CAMP";
        private String location;
        private String district;
        private Instant startAt;
        private Instant endAt;
        private int registeredCount = 0;
        private String status = "UPCOMING";

        public Long getId() { return id; }
        public Long getOrganizerUserId() { return organizerUserId; }
        public void setOrganizerUserId(Long organizerUserId) { this.organizerUserId = organizerUserId; }
        public Long getNgoId() { return ngoId; }
        public void setNgoId(Long ngoId) { this.ngoId = ngoId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCampaignType() { return campaignType; }
        public void setCampaignType(String campaignType) { this.campaignType = campaignType; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public Instant getStartAt() { return startAt; }
        public void setStartAt(Instant startAt) { this.startAt = startAt; }
        public Instant getEndAt() { return endAt; }
        public void setEndAt(Instant endAt) { this.endAt = endAt; }
        public int getRegisteredCount() { return registeredCount; }
        public void setRegisteredCount(int registeredCount) { this.registeredCount = registeredCount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    @Entity
    @Table(name = "campaign_registrations")
    public static class CampaignRegistration {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long campaignId;
        private Long userId;
        private Instant registeredAt = Instant.now();

        public Long getId() { return id; }
        public Long getCampaignId() { return campaignId; }
        public void setCampaignId(Long campaignId) { this.campaignId = campaignId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public Instant getRegisteredAt() { return registeredAt; }
    }

    @Entity
    @Table(name = "disaster_events")
    public static class DisasterEvent {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String title;
        private String disasterType;
        private String severity = "HIGH";
        private String district;
        private String state;
        @Column(columnDefinition = "TEXT")
        private String description;
        private boolean active = true;
        private Long createdByUserId;
        private Instant createdAt = Instant.now();
        private Instant resolvedAt;

        public Long getId() { return id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDisasterType() { return disasterType; }
        public void setDisasterType(String disasterType) { this.disasterType = disasterType; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Long getCreatedByUserId() { return createdByUserId; }
        public void setCreatedByUserId(Long createdByUserId) { this.createdByUserId = createdByUserId; }
        public Instant getCreatedAt() { return createdAt; }
        public Instant getResolvedAt() { return resolvedAt; }
        public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
    }

    @Entity
    @Table(name = "feedback")
    public static class Feedback {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long userId;
        private String category;
        private int rating;
        @Column(columnDefinition = "TEXT")
        private String message;
        @Column(columnDefinition = "TEXT")
        private String voiceTranscript;
        private Long attachmentDocId;
        private boolean isAnonymous = false;
        private boolean isSuggestion = false;
        private String status = "PENDING";
        @Column(columnDefinition = "TEXT")
        private String adminReply;
        private Long reviewedByUserId;
        private Instant reviewedAt;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public int getRating() { return rating; }
        public void setRating(int rating) { this.rating = rating; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getVoiceTranscript() { return voiceTranscript; }
        public void setVoiceTranscript(String voiceTranscript) { this.voiceTranscript = voiceTranscript; }
        public Long getAttachmentDocId() { return attachmentDocId; }
        public void setAttachmentDocId(Long attachmentDocId) { this.attachmentDocId = attachmentDocId; }
        public boolean isAnonymous() { return isAnonymous; }
        public void setAnonymous(boolean anonymous) { isAnonymous = anonymous; }
        public boolean isSuggestion() { return isSuggestion; }
        public void setSuggestion(boolean suggestion) { isSuggestion = suggestion; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminReply() { return adminReply; }
        public void setAdminReply(String adminReply) { this.adminReply = adminReply; }
        public Long getReviewedByUserId() { return reviewedByUserId; }
        public void setReviewedByUserId(Long reviewedByUserId) { this.reviewedByUserId = reviewedByUserId; }
        public Instant getReviewedAt() { return reviewedAt; }
        public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "complaints")
    public static class Complaint {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long userId;
        private String targetType;
        private String targetId;
        private String subject;
        @Column(columnDefinition = "TEXT")
        private String description;
        private boolean isAnonymous = false;
        private String status = "PENDING";
        @Column(columnDefinition = "TEXT")
        private String adminReply;
        private Long assignedAdminUserId;
        private Instant resolvedAt;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTargetType() { return targetType; }
        public void setTargetType(String targetType) { this.targetType = targetType; }
        public String getTargetId() { return targetId; }
        public void setTargetId(String targetId) { this.targetId = targetId; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public boolean isAnonymous() { return isAnonymous; }
        public void setAnonymous(boolean anonymous) { isAnonymous = anonymous; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminReply() { return adminReply; }
        public void setAdminReply(String adminReply) { this.adminReply = adminReply; }
        public Long getAssignedAdminUserId() { return assignedAdminUserId; }
        public void setAssignedAdminUserId(Long assignedAdminUserId) { this.assignedAdminUserId = assignedAdminUserId; }
        public Instant getResolvedAt() { return resolvedAt; }
        public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
        public Instant getCreatedAt() { return createdAt; }
    }
}

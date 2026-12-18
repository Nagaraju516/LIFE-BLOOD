package org.lifeblood.donor;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "donor_profiles")
public class DonorProfile {
    @Id
    private Long userId;

    @Column(nullable = false, length = 10)
    private String bloodGroup;

    @Column(nullable = false, length = 10)
    private String rhFactor;

    @Column(nullable = false, length = 30)
    private String availabilityStatus = "AVAILABLE";

    private boolean nightAvailabilityEnabled = false;
    private String nightStartTime = "23:00";
    private String nightEndTime = "07:00";
    private String preferredDonationLocation;
    private LocalDate lastDonationDate;
    private LocalDate temporaryUnavailableUntil;
    private boolean donorVerified = false;
    private boolean consentGranted = false;
    private boolean hidePhonePublicly = true;

    @Column(unique = true)
    private String referralCode;
    private Long referredByUserId;
    private int totalVerifiedDonations = 0;
    private Double latitude;
    private Double longitude;
    private Instant updatedAt = Instant.now();

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public String getRhFactor() { return rhFactor; }
    public void setRhFactor(String rhFactor) { this.rhFactor = rhFactor; }
    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
    public boolean isNightAvailabilityEnabled() { return nightAvailabilityEnabled; }
    public void setNightAvailabilityEnabled(boolean nightAvailabilityEnabled) { this.nightAvailabilityEnabled = nightAvailabilityEnabled; }
    public String getNightStartTime() { return nightStartTime; }
    public void setNightStartTime(String nightStartTime) { this.nightStartTime = nightStartTime; }
    public String getNightEndTime() { return nightEndTime; }
    public void setNightEndTime(String nightEndTime) { this.nightEndTime = nightEndTime; }
    public String getPreferredDonationLocation() { return preferredDonationLocation; }
    public void setPreferredDonationLocation(String preferredDonationLocation) { this.preferredDonationLocation = preferredDonationLocation; }
    public LocalDate getLastDonationDate() { return lastDonationDate; }
    public void setLastDonationDate(LocalDate lastDonationDate) { this.lastDonationDate = lastDonationDate; }
    public LocalDate getTemporaryUnavailableUntil() { return temporaryUnavailableUntil; }
    public void setTemporaryUnavailableUntil(LocalDate temporaryUnavailableUntil) { this.temporaryUnavailableUntil = temporaryUnavailableUntil; }
    public boolean isDonorVerified() { return donorVerified; }
    public void setDonorVerified(boolean donorVerified) { this.donorVerified = donorVerified; }
    public boolean isConsentGranted() { return consentGranted; }
    public void setConsentGranted(boolean consentGranted) { this.consentGranted = consentGranted; }
    public boolean isHidePhonePublicly() { return hidePhonePublicly; }
    public void setHidePhonePublicly(boolean hidePhonePublicly) { this.hidePhonePublicly = hidePhonePublicly; }
    public String getReferralCode() { return referralCode; }
    public void setReferralCode(String referralCode) { this.referralCode = referralCode; }
    public Long getReferredByUserId() { return referredByUserId; }
    public void setReferredByUserId(Long referredByUserId) { this.referredByUserId = referredByUserId; }
    public int getTotalVerifiedDonations() { return totalVerifiedDonations; }
    public void setTotalVerifiedDonations(int totalVerifiedDonations) { this.totalVerifiedDonations = totalVerifiedDonations; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

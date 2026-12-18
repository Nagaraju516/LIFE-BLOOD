package org.lifeblood.auth;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_preferences")
public class UserPreference {
    @Id
    private Long userId;

    @Column(nullable = false, length = 10)
    private String languageCode = "en";

    @Column(nullable = false, length = 20)
    private String appMode = "NORMAL";

    private boolean highContrast = false;
    private boolean darkMode = false;
    private boolean slowVoice = false;

    @Column(nullable = false, length = 20)
    private String fontScale = "NORMAL";

    private boolean notifyInApp = true;
    private boolean notifyEmergencyNight = false;
    private Instant updatedAt = Instant.now();

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getLanguageCode() { return languageCode; }
    public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }
    public String getAppMode() { return appMode; }
    public void setAppMode(String appMode) { this.appMode = appMode; }
    public boolean isHighContrast() { return highContrast; }
    public void setHighContrast(boolean highContrast) { this.highContrast = highContrast; }
    public boolean isDarkMode() { return darkMode; }
    public void setDarkMode(boolean darkMode) { this.darkMode = darkMode; }
    public boolean isSlowVoice() { return slowVoice; }
    public void setSlowVoice(boolean slowVoice) { this.slowVoice = slowVoice; }
    public String getFontScale() { return fontScale; }
    public void setFontScale(String fontScale) { this.fontScale = fontScale; }
    public boolean isNotifyInApp() { return notifyInApp; }
    public void setNotifyInApp(boolean notifyInApp) { this.notifyInApp = notifyInApp; }
    public boolean isNotifyEmergencyNight() { return notifyEmergencyNight; }
    public void setNotifyEmergencyNight(boolean notifyEmergencyNight) { this.notifyEmergencyNight = notifyEmergencyNight; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

package org.lifeblood.awareness;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

public class AwarenessEntities {

    @Entity
    @Table(name = "awareness_content")
    public static class AwarenessContent {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String contentType;
        private String languageCode = "en";
        private String title;
        private String summary;
        @Column(columnDefinition = "TEXT")
        private String body;
        private String mediaUrl;
        private LocalDate eventDate;
        private boolean medicallyReviewed = true;
        private boolean published = true;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public String getLanguageCode() { return languageCode; }
        public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getSummary() { return summary; }
        public void setSummary(String summary) { this.summary = summary; }
        public String getBody() { return body; }
        public void setBody(String body) { this.body = body; }
        public String getMediaUrl() { return mediaUrl; }
        public void setMediaUrl(String mediaUrl) { this.mediaUrl = mediaUrl; }
        public LocalDate getEventDate() { return eventDate; }
        public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
        public boolean isMedicallyReviewed() { return medicallyReviewed; }
        public void setMedicallyReviewed(boolean medicallyReviewed) { this.medicallyReviewed = medicallyReviewed; }
        public boolean isPublished() { return published; }
        public void setPublished(boolean published) { this.published = published; }
        public Instant getCreatedAt() { return createdAt; }
    }

    @Entity
    @Table(name = "educational_quizzes")
    public static class EducationalQuiz {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String languageCode = "en";
        private String question;
        @Column(name = "option_a")
        private String optionA;
        @Column(name = "option_b")
        private String optionB;
        @Column(name = "option_c")
        private String optionC;
        @Column(name = "option_d")
        private String optionD;
        private String correctOption;
        private String explanation;

        public Long getId() { return id; }
        public String getLanguageCode() { return languageCode; }
        public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }
        public String getQuestion() { return question; }
        public void setQuestion(String question) { this.question = question; }
        public String getOptionA() { return optionA; }
        public void setOptionA(String optionA) { this.optionA = optionA; }
        public String getOptionB() { return optionB; }
        public void setOptionB(String optionB) { this.optionB = optionB; }
        public String getOptionC() { return optionC; }
        public void setOptionC(String optionC) { this.optionC = optionC; }
        public String getOptionD() { return optionD; }
        public void setOptionD(String optionD) { this.optionD = optionD; }
        public String getCorrectOption() { return correctOption; }
        public void setCorrectOption(String correctOption) { this.correctOption = correctOption; }
        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }
    }

    @Entity
    @Table(name = "helpline_directory")
    public static class HelplineDirectory {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String title;
        private String phoneNumber;
        private String category;
        private String state;
        private String district;
        @Column(name = "available_24x7")
        private boolean available24x7 = true;
        private boolean verified = true;
        private Instant lastVerifiedAt = Instant.now();

        public Long getId() { return id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getPhoneNumber() { return phoneNumber; }
        public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public boolean isAvailable24x7() { return available24x7; }
        public void setAvailable24x7(boolean available24x7) { this.available24x7 = available24x7; }
        public boolean isVerified() { return verified; }
        public void setVerified(boolean verified) { this.verified = verified; }
        public Instant getLastVerifiedAt() { return lastVerifiedAt; }
    }

    @Entity
    @Table(name = "appreciation_wall")
    public static class AppreciationWall {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String donorDisplayName;
        private String district;
        private String storyTitle;
        private String storyText;
        private boolean approved = true;
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public String getDonorDisplayName() { return donorDisplayName; }
        public void setDonorDisplayName(String donorDisplayName) { this.donorDisplayName = donorDisplayName; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getStoryTitle() { return storyTitle; }
        public void setStoryTitle(String storyTitle) { this.storyTitle = storyTitle; }
        public String getStoryText() { return storyText; }
        public void setStoryText(String storyText) { this.storyText = storyText; }
        public boolean isApproved() { return approved; }
        public void setApproved(boolean approved) { this.approved = approved; }
        public Instant getCreatedAt() { return createdAt; }
    }
}

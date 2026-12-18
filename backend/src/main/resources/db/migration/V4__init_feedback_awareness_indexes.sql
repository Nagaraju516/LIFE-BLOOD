-- ============================================================================
-- LIFE BLOOD - V4: Notifications, Feedback, Complaints, Docs, Awareness & Indexes
-- ============================================================================

CREATE TABLE uploaded_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id BIGINT,
    request_id BIGINT,
    institution_type VARCHAR(30),
    institution_id BIGINT,
    document_type VARCHAR(40) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    stored_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    verified_by_user_id BIGINT,
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_udoc_owner FOREIGN KEY (owner_user_id) REFERENCES users(id),
    CONSTRAINT fk_udoc_req FOREIGN KEY (request_id) REFERENCES blood_requests(id)
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_user_id BIGINT NOT NULL,
    channel VARCHAR(30) NOT NULL DEFAULT 'IN_APP',
    category VARCHAR(40) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(600) NOT NULL,
    language_code VARCHAR(10) DEFAULT 'en',
    reference_type VARCHAR(40),
    reference_id VARCHAR(60),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    delivery_status VARCHAR(30) NOT NULL DEFAULT 'DELIVERED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (recipient_user_id) REFERENCES users(id)
);

CREATE TABLE feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    category VARCHAR(40) NOT NULL,
    rating INT NOT NULL,
    message TEXT,
    voice_transcript TEXT,
    attachment_doc_id BIGINT,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    is_suggestion BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    admin_reply TEXT,
    reviewed_by_user_id BIGINT,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fb_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE complaints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    target_type VARCHAR(40) NOT NULL,
    target_id VARCHAR(60),
    subject VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    admin_reply TEXT,
    assigned_admin_user_id BIGINT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comp_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE awareness_content (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    content_type VARCHAR(40) NOT NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    title VARCHAR(180) NOT NULL,
    summary VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    media_url VARCHAR(300),
    event_date DATE,
    medically_reviewed BOOLEAN NOT NULL DEFAULT TRUE,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE educational_quizzes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    question VARCHAR(300) NOT NULL,
    option_a VARCHAR(180) NOT NULL,
    option_b VARCHAR(180) NOT NULL,
    option_c VARCHAR(180) NOT NULL,
    option_d VARCHAR(180) NOT NULL,
    correct_option VARCHAR(1) NOT NULL,
    explanation VARCHAR(400) NOT NULL
);

CREATE TABLE helpline_directory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(140) NOT NULL,
    phone_number VARCHAR(40) NOT NULL,
    category VARCHAR(40) NOT NULL,
    state VARCHAR(80) NOT NULL DEFAULT 'ALL_INDIA',
    district VARCHAR(80) NOT NULL DEFAULT 'ALL',
    available_24x7 BOOLEAN NOT NULL DEFAULT TRUE,
    verified BOOLEAN NOT NULL DEFAULT TRUE,
    last_verified_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE appreciation_wall (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    donor_display_name VARCHAR(120) NOT NULL,
    district VARCHAR(80) NOT NULL,
    story_title VARCHAR(160) NOT NULL,
    story_text VARCHAR(600) NOT NULL,
    approved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE translation_overrides (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    language_code VARCHAR(10) NOT NULL,
    translation_key VARCHAR(160) NOT NULL,
    translation_value TEXT NOT NULL,
    updated_by_user_id BIGINT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_lang_key UNIQUE (language_code, translation_key),
    CONSTRAINT fk_to_lang FOREIGN KEY (language_code) REFERENCES languages(code)
);

-- Indexes for fast emergency searches, night matching, and audits
CREATE INDEX idx_users_district ON users(district);
CREATE INDEX idx_donor_bg_status ON donor_profiles(blood_group, availability_status, night_availability_enabled);
CREATE INDEX idx_blood_req_status_prio ON blood_requests(status, priority, district);
CREATE INDEX idx_blood_req_tracking ON blood_requests(tracking_code);
CREATE INDEX idx_hospitals_district_ver ON hospitals(district, verification_status);
CREATE INDEX idx_bb_district_ver ON blood_banks(district, verification_status);
CREATE INDEX idx_inv_bank_bg ON blood_inventory(blood_bank_id, blood_group, component_code, status);
CREATE INDEX idx_notif_user_read ON notifications(recipient_user_id, is_read);
CREATE INDEX idx_audit_created ON audit_logs(created_at, action);

-- Seed Verified Public Helplines (India National Emergency & Blood Helplines)
INSERT INTO helpline_directory (title, phone_number, category, state, district, available_24x7, verified) VALUES
('National Emergency Number (Police / Fire / Medical)', '112', 'EMERGENCY', 'ALL_INDIA', 'ALL', TRUE, TRUE),
('National Ambulance Emergency Service', '108', 'AMBULANCE', 'ALL_INDIA', 'ALL', TRUE, TRUE),
('National Health & Blood Helpline', '104', 'HEALTH_HELPLINE', 'ALL_INDIA', 'ALL', TRUE, TRUE),
('National Blood Transfusion Council (e-RaktKosh Info)', '1800-11-4770', 'BLOOD_HELPLINE', 'ALL_INDIA', 'ALL', TRUE, TRUE),
('Disaster Management Helpline (NDMA)', '1078', 'DISASTER', 'ALL_INDIA', 'ALL', TRUE, TRUE);

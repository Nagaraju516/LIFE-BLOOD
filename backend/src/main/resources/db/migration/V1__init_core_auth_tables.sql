-- ============================================================================
-- LIFE BLOOD - V1: Core Auth, Roles, Permissions, Languages, Sessions, Audit
-- Zero Money Policy: Strictly NO payment or financial tables.
-- ============================================================================

CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(80) NOT NULL,
    description VARCHAR(255)
);

CREATE TABLE permissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(255)
);

CREATE TABLE role_permissions (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

CREATE TABLE languages (
    code VARCHAR(10) PRIMARY KEY,
    english_name VARCHAR(60) NOT NULL,
    native_name VARCHAR(80) NOT NULL,
    direction VARCHAR(3) NOT NULL DEFAULT 'LTR',
    speech_bcp47 VARCHAR(20) NOT NULL,
    font_family VARCHAR(120) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(25) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMP NULL,
    deletion_requested_at TIMESTAMP NULL,
    district VARCHAR(80),
    city VARCHAR(80),
    pin_code VARCHAR(15),
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Kolkata',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE user_preferences (
    user_id BIGINT PRIMARY KEY,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    app_mode VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    high_contrast BOOLEAN NOT NULL DEFAULT FALSE,
    dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
    slow_voice BOOLEAN NOT NULL DEFAULT FALSE,
    font_scale VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    notify_in_app BOOLEAN NOT NULL DEFAULT TRUE,
    notify_emergency_night BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_up_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_up_lang FOREIGN KEY (language_code) REFERENCES languages(code)
);

CREATE TABLE user_consents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    consent_type VARCHAR(60) NOT NULL,
    granted BOOLEAN NOT NULL,
    policy_version VARCHAR(30) NOT NULL,
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_uc_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE user_devices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    device_fingerprint VARCHAR(128) NOT NULL,
    device_label VARCHAR(120) NOT NULL,
    user_agent VARCHAR(255),
    trusted BOOLEAN NOT NULL DEFAULT FALSE,
    last_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ud_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE user_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    device_id BIGINT,
    token_id VARCHAR(80) NOT NULL UNIQUE,
    refresh_token_hash VARCHAR(255) NOT NULL,
    ip_address VARCHAR(64),
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_us_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_us_device FOREIGN KEY (device_id) REFERENCES user_devices(id)
);

CREATE TABLE otp_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    target_identifier VARCHAR(150) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    purpose VARCHAR(40) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    consumed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    actor_user_id BIGINT,
    actor_role VARCHAR(40),
    action VARCHAR(80) NOT NULL,
    target_type VARCHAR(60) NOT NULL,
    target_id VARCHAR(80),
    details TEXT,
    ip_address VARCHAR(64),
    severity VARCHAR(20) NOT NULL DEFAULT 'INFO',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Roles & 12 Languages
INSERT INTO roles (code, name, description) VALUES
('DONOR', 'Blood Donor', 'Voluntary blood donor'),
('SEEKER', 'Blood Seeker / Caregiver', 'Patient or family caregiver seeking blood'),
('HOSPITAL', 'Hospital', 'Authorized hospital staff managing verification and clinical statuses'),
('BLOOD_BANK', 'Blood Bank', 'Licensed blood bank managing inventory and traceability'),
('VOLUNTEER', 'Volunteer', 'Community volunteer supporting emergency coordination'),
('NGO', 'NGO', 'Verified non-governmental organization running donation camps'),
('MODERATOR', 'Moderator', 'Reviews feedback, complaints, and community content'),
('ADMIN', 'Admin', 'Platform administrator managing verifications and operations'),
('SUPER_ADMIN', 'Super Admin', 'Highest governance role overseeing system health and admin access');

INSERT INTO languages (code, english_name, native_name, direction, speech_bcp47, font_family, sort_order) VALUES
('te', 'Telugu', 'తెలుగు', 'LTR', 'te-IN', 'Noto Sans Telugu, sans-serif', 1),
('en', 'English', 'English', 'LTR', 'en-IN', 'Inter, system-ui, sans-serif', 2),
('hi', 'Hindi', 'हिन्दी', 'LTR', 'hi-IN', 'Noto Sans Devanagari, sans-serif', 3),
('ta', 'Tamil', 'தமிழ்', 'LTR', 'ta-IN', 'Noto Sans Tamil, sans-serif', 4),
('kn', 'Kannada', 'ಕನ್ನಡ', 'LTR', 'kn-IN', 'Noto Sans Kannada, sans-serif', 5),
('ml', 'Malayalam', 'മലയാളം', 'LTR', 'ml-IN', 'Noto Sans Malayalam, sans-serif', 6),
('bn', 'Bengali', 'বাংলা', 'LTR', 'bn-IN', 'Noto Sans Bengali, sans-serif', 7),
('mr', 'Marathi', 'मराठी', 'LTR', 'mr-IN', 'Noto Sans Devanagari, sans-serif', 8),
('gu', 'Gujarati', 'ગુજરાતી', 'LTR', 'gu-IN', 'Noto Sans Gujarati, sans-serif', 9),
('pa', 'Punjabi', 'ਪੰਜਾਬੀ', 'LTR', 'pa-IN', 'Noto Sans Gurmukhi, sans-serif', 10),
('or', 'Odia', 'ଓଡ଼ିଆ', 'LTR', 'or-IN', 'Noto Sans Oriya, sans-serif', 11),
('ur', 'Urdu', 'اردو', 'RTL', 'ur-IN', 'Noto Nastaliq Urdu, Noto Sans Arabic, sans-serif', 12);

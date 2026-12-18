-- ============================================================================
-- LIFE BLOOD - V2: Blood Groups, Components, Donors, Patients, Requests, SOS
-- ============================================================================

CREATE TABLE blood_groups (
    code VARCHAR(10) PRIMARY KEY,
    abo_group VARCHAR(4) NOT NULL,
    rh_factor VARCHAR(10) NOT NULL,
    display_name VARCHAR(30) NOT NULL
);

CREATE TABLE blood_components (
    code VARCHAR(30) PRIMARY KEY,
    display_name VARCHAR(80) NOT NULL,
    storage_temp_range VARCHAR(40) NOT NULL,
    description VARCHAR(255)
);

CREATE TABLE hospitals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id BIGINT,
    name VARCHAR(160) NOT NULL,
    registration_number VARCHAR(80) NOT NULL UNIQUE,
    license_document_id BIGINT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    verified_by_user_id BIGINT,
    verified_at TIMESTAMP NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    pin_code VARCHAR(15) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    emergency_phone VARCHAR(30) NOT NULL,
    is_government BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hosp_owner FOREIGN KEY (owner_user_id) REFERENCES users(id)
);

CREATE TABLE hospital_branches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT NOT NULL,
    branch_name VARCHAR(140) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    pin_code VARCHAR(15) NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    CONSTRAINT fk_hb_hosp FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

CREATE TABLE hospital_staff (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL UNIQUE,
    staff_role VARCHAR(60) NOT NULL,
    license_id VARCHAR(80),
    authorized_clinical_updates BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_hs_hosp FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
    CONSTRAINT fk_hs_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE donor_profiles (
    user_id BIGINT PRIMARY KEY,
    blood_group VARCHAR(10) NOT NULL,
    rh_factor VARCHAR(10) NOT NULL,
    availability_status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    night_availability_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    night_start_time VARCHAR(5) NOT NULL DEFAULT '23:00',
    night_end_time VARCHAR(5) NOT NULL DEFAULT '07:00',
    preferred_donation_location VARCHAR(160),
    last_donation_date DATE,
    temporary_unavailable_until DATE,
    donor_verified BOOLEAN NOT NULL DEFAULT FALSE,
    consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
    hide_phone_publicly BOOLEAN NOT NULL DEFAULT TRUE,
    referral_code VARCHAR(30) UNIQUE,
    referred_by_user_id BIGINT,
    total_verified_donations INT NOT NULL DEFAULT 0,
    latitude DOUBLE,
    longitude DOUBLE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_dp_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_dp_bg FOREIGN KEY (blood_group) REFERENCES blood_groups(code)
);

CREATE TABLE donor_availability (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    donor_user_id BIGINT NOT NULL,
    available_date DATE NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    night_slot_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    custom_start_time VARCHAR(5),
    custom_end_time VARCHAR(5),
    notes VARCHAR(255),
    CONSTRAINT fk_da_donor FOREIGN KEY (donor_user_id) REFERENCES donor_profiles(user_id),
    CONSTRAINT uq_donor_date UNIQUE (donor_user_id, available_date)
);

CREATE TABLE donor_blocks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_user_id BIGINT NOT NULL,
    blocked_donor_user_id BIGINT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_db_rep FOREIGN KEY (reporter_user_id) REFERENCES users(id),
    CONSTRAINT fk_db_blk FOREIGN KEY (blocked_donor_user_id) REFERENCES users(id)
);

CREATE TABLE caregivers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    family_group_name VARCHAR(120) NOT NULL,
    consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cg_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE patients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id BIGINT NOT NULL,
    caregiver_id BIGINT,
    patient_name VARCHAR(120) NOT NULL,
    age INT,
    gender VARCHAR(20),
    blood_group VARCHAR(10) NOT NULL,
    medical_notes VARCHAR(500),
    primary_hospital_id BIGINT,
    privacy_share_with_family BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pat_owner FOREIGN KEY (owner_user_id) REFERENCES users(id),
    CONSTRAINT fk_pat_cg FOREIGN KEY (caregiver_id) REFERENCES caregivers(id),
    CONSTRAINT fk_pat_bg FOREIGN KEY (blood_group) REFERENCES blood_groups(code),
    CONSTRAINT fk_pat_hosp FOREIGN KEY (primary_hospital_id) REFERENCES hospitals(id)
);

CREATE TABLE emergency_contacts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    contact_name VARCHAR(120) NOT NULL,
    relationship VARCHAR(60) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    notify_on_sos BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_ec_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE blood_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tracking_code VARCHAR(40) NOT NULL UNIQUE,
    qr_token VARCHAR(80) NOT NULL UNIQUE,
    requester_user_id BIGINT,
    patient_id BIGINT,
    patient_display_name VARCHAR(120) NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    blood_group VARCHAR(10) NOT NULL,
    component_code VARCHAR(30) NOT NULL DEFAULT 'WHOLE_BLOOD',
    units_required INT NOT NULL DEFAULT 1,
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    clinical_cross_match_status VARCHAR(40) NOT NULL DEFAULT 'NOT_STARTED',
    hospital_id BIGINT,
    hospital_name VARCHAR(160) NOT NULL,
    city VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    pin_code VARCHAR(15),
    latitude DOUBLE,
    longitude DOUBLE,
    required_by TIMESTAMP NOT NULL,
    is_sos_unauthenticated BOOLEAN NOT NULL DEFAULT FALSE,
    is_night_request BOOLEAN NOT NULL DEFAULT FALSE,
    duplicate_of_request_id BIGINT,
    notes VARCHAR(600),
    verified_by_hospital_user_id BIGINT,
    verified_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_br_req_user FOREIGN KEY (requester_user_id) REFERENCES users(id),
    CONSTRAINT fk_br_pat FOREIGN KEY (patient_id) REFERENCES patients(id),
    CONSTRAINT fk_br_bg FOREIGN KEY (blood_group) REFERENCES blood_groups(code),
    CONSTRAINT fk_br_comp FOREIGN KEY (component_code) REFERENCES blood_components(code),
    CONSTRAINT fk_br_hosp FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

CREATE TABLE request_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    previous_status VARCHAR(40),
    new_status VARCHAR(40) NOT NULL,
    changed_by_user_id BIGINT,
    remarks VARCHAR(400),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rsh_req FOREIGN KEY (request_id) REFERENCES blood_requests(id)
);

CREATE TABLE emergency_cases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL UNIQUE,
    sos_confirmation_token VARCHAR(80) NOT NULL,
    escalation_level INT NOT NULL DEFAULT 1,
    location_consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_hospital_ack BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_donor_count INT NOT NULL DEFAULT 0,
    closed_at TIMESTAMP NULL,
    closure_notes VARCHAR(400),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ecase_req FOREIGN KEY (request_id) REFERENCES blood_requests(id)
);

CREATE TABLE donor_matches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    donor_user_id BIGINT NOT NULL,
    match_score INT NOT NULL,
    distance_km DOUBLE,
    match_status VARCHAR(30) NOT NULL DEFAULT 'SUGGESTED',
    notification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    donor_response VARCHAR(30) NOT NULL DEFAULT 'NO_RESPONSE',
    responded_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_dm_req FOREIGN KEY (request_id) REFERENCES blood_requests(id),
    CONSTRAINT fk_dm_donor FOREIGN KEY (donor_user_id) REFERENCES donor_profiles(user_id),
    CONSTRAINT uq_req_donor_match UNIQUE (request_id, donor_user_id)
);

-- Seed Reference Blood Groups & Components
INSERT INTO blood_groups (code, abo_group, rh_factor, display_name) VALUES
('O_POS', 'O', 'POSITIVE', 'O+'),
('O_NEG', 'O', 'NEGATIVE', 'O-'),
('A_POS', 'A', 'POSITIVE', 'A+'),
('A_NEG', 'A', 'NEGATIVE', 'A-'),
('B_POS', 'B', 'POSITIVE', 'B+'),
('B_NEG', 'B', 'NEGATIVE', 'B-'),
('AB_POS', 'AB', 'POSITIVE', 'AB+'),
('AB_NEG', 'AB', 'NEGATIVE', 'AB-');

INSERT INTO blood_components (code, display_name, storage_temp_range, description) VALUES
('WHOLE_BLOOD', 'Whole Blood', '2°C - 6°C', 'Complete blood unit; component suitability verified by licensed medical staff.'),
('PRBC', 'Packed Red Blood Cells', '2°C - 6°C', 'Concentrated red cells for anemia, trauma, and surgical blood loss.'),
('PLATELETS', 'Platelets', '20°C - 24°C (agitated)', 'Thrombocytes for thrombocytopenia and oncology/dengue care.'),
('PLASMA', 'Plasma (FFP)', '-18°C or colder', 'Fresh frozen plasma for clotting factor deficiencies.');

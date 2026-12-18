-- ============================================================================
-- LIFE BLOOD - V3: Blood Banks, Inventory, Cold Chain, Appointments, NGOs, Disaster
-- ============================================================================

CREATE TABLE blood_banks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id BIGINT,
    name VARCHAR(160) NOT NULL,
    license_number VARCHAR(80) NOT NULL UNIQUE,
    license_document_id BIGINT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    verified_by_user_id BIGINT,
    verified_at TIMESTAMP NULL,
    is_government BOOLEAN NOT NULL DEFAULT FALSE,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    district VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    pin_code VARCHAR(15) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    contact_phone VARCHAR(30) NOT NULL,
    last_stock_confirmed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bb_owner FOREIGN KEY (owner_user_id) REFERENCES users(id)
);

CREATE TABLE blood_inventory (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    blood_bank_id BIGINT NOT NULL,
    bag_code VARCHAR(80) NOT NULL UNIQUE,
    qr_payload VARCHAR(200) NOT NULL,
    blood_group VARCHAR(10) NOT NULL,
    component_code VARCHAR(30) NOT NULL,
    units_available INT NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    collected_at DATE NOT NULL,
    expires_at DATE NOT NULL,
    reserved_for_request_id BIGINT,
    confirmed_by_user_id BIGINT,
    last_confirmed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bi_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id),
    CONSTRAINT fk_bi_bg FOREIGN KEY (blood_group) REFERENCES blood_groups(code),
    CONSTRAINT fk_bi_comp FOREIGN KEY (component_code) REFERENCES blood_components(code),
    CONSTRAINT fk_bi_req FOREIGN KEY (reserved_for_request_id) REFERENCES blood_requests(id)
);

CREATE TABLE blood_cold_chain_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    blood_bank_id BIGINT NOT NULL,
    storage_unit_code VARCHAR(60) NOT NULL,
    temperature_celsius DOUBLE NOT NULL,
    min_allowed DOUBLE NOT NULL DEFAULT 2.0,
    max_allowed DOUBLE NOT NULL DEFAULT 6.0,
    alert_triggered BOOLEAN NOT NULL DEFAULT FALSE,
    recorded_by_user_id BIGINT,
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bccl_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id)
);

CREATE TABLE blood_stock_transfers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    from_blood_bank_id BIGINT NOT NULL,
    to_blood_bank_id BIGINT,
    to_hospital_id BIGINT,
    bag_code VARCHAR(80) NOT NULL,
    blood_group VARCHAR(10) NOT NULL,
    component_code VARCHAR(30) NOT NULL,
    transfer_status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED',
    notes VARCHAR(255),
    transferred_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bst_from FOREIGN KEY (from_blood_bank_id) REFERENCES blood_banks(id)
);

CREATE TABLE blood_recalls (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    blood_bank_id BIGINT NOT NULL,
    bag_code VARCHAR(80) NOT NULL,
    reason VARCHAR(300) NOT NULL,
    recall_status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    initiated_by_user_id BIGINT,
    initiated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_brec_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id)
);

CREATE TABLE donation_appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    donor_user_id BIGINT NOT NULL,
    hospital_id BIGINT,
    blood_bank_id BIGINT,
    scheduled_at TIMESTAMP NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    notes VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_dapp_donor FOREIGN KEY (donor_user_id) REFERENCES donor_profiles(user_id),
    CONSTRAINT fk_dapp_hosp FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
    CONSTRAINT fk_dapp_bb FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id)
);

CREATE TABLE donation_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    donor_user_id BIGINT NOT NULL,
    request_id BIGINT,
    hospital_id BIGINT,
    blood_bank_id BIGINT,
    blood_group VARCHAR(10) NOT NULL,
    component_code VARCHAR(30) NOT NULL DEFAULT 'WHOLE_BLOOD',
    units_donated INT NOT NULL DEFAULT 1,
    verified_by_user_id BIGINT,
    donated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    certificate_code VARCHAR(60) UNIQUE,
    CONSTRAINT fk_drec_donor FOREIGN KEY (donor_user_id) REFERENCES donor_profiles(user_id),
    CONSTRAINT fk_drec_req FOREIGN KEY (request_id) REFERENCES blood_requests(id)
);

CREATE TABLE ngos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id BIGINT,
    name VARCHAR(160) NOT NULL,
    registration_id VARCHAR(80) NOT NULL UNIQUE,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    verified_by_user_id BIGINT,
    verified_at TIMESTAMP NULL,
    district VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    focus_area VARCHAR(160),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ngo_owner FOREIGN KEY (owner_user_id) REFERENCES users(id)
);

CREATE TABLE volunteers (
    user_id BIGINT PRIMARY KEY,
    network_level VARCHAR(30) NOT NULL DEFAULT 'VILLAGE',
    group_name VARCHAR(120),
    ngo_id BIGINT,
    district VARCHAR(80) NOT NULL,
    mandal VARCHAR(80),
    village_or_ward VARCHAR(80),
    night_available BOOLEAN NOT NULL DEFAULT FALSE,
    shifts_completed INT NOT NULL DEFAULT 0,
    badge_title VARCHAR(80) DEFAULT 'Community Helper',
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_vol_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_vol_ngo FOREIGN KEY (ngo_id) REFERENCES ngos(id)
);

CREATE TABLE donation_campaigns (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organizer_user_id BIGINT NOT NULL,
    ngo_id BIGINT,
    title VARCHAR(160) NOT NULL,
    campaign_type VARCHAR(40) NOT NULL DEFAULT 'CAMP',
    location VARCHAR(200) NOT NULL,
    district VARCHAR(80) NOT NULL,
    start_at TIMESTAMP NOT NULL,
    end_at TIMESTAMP NOT NULL,
    registered_count INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'UPCOMING',
    CONSTRAINT fk_dcamp_org FOREIGN KEY (organizer_user_id) REFERENCES users(id),
    CONSTRAINT fk_dcamp_ngo FOREIGN KEY (ngo_id) REFERENCES ngos(id)
);

CREATE TABLE campaign_registrations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    campaign_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cr_camp FOREIGN KEY (campaign_id) REFERENCES donation_campaigns(id),
    CONSTRAINT fk_cr_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT uq_camp_user UNIQUE (campaign_id, user_id)
);

CREATE TABLE disaster_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    disaster_type VARCHAR(40) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'HIGH',
    district VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by_user_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL
);

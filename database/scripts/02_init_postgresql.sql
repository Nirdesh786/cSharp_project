-- =========================================================================
-- MEDICASE - POSTGRESQL INITIALIZATION SCRIPT (SIH26047 - Ministry of AYUSH)
-- Target: PostgreSQL 14 / 15 / 16 / 17
-- =========================================================================

CREATE TABLE IF NOT EXISTS hospitals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    registration_number VARCHAR(50),
    address VARCHAR(250),
    city VARCHAR(100),
    state VARCHAR(50),
    contact_phone VARCHAR(20),
    contact_email VARCHAR(100),
    is_ayush_institute BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
    id SERIAL PRIMARY KEY,
    hospital_id INT NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(250),
    is_ayush_wing BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS patient_profiles (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(450),
    patient_registration_number VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender INT NOT NULL,
    blood_group INT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address VARCHAR(300),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    abha_address VARCHAR(50),
    abha_number VARCHAR(50),
    qr_code_base64 TEXT,
    preferred_language VARCHAR(50) DEFAULT 'English',
    hospital_id INT NOT NULL REFERENCES hospitals(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_patients_phone ON patient_profiles(phone_number);
CREATE INDEX IF NOT EXISTS idx_patients_abha ON patient_profiles(abha_address);

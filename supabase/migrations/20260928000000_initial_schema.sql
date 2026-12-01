-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom Types
CREATE TYPE registration_status_type AS ENUM ('draft', 'completed');
CREATE TYPE verification_status_type AS ENUM ('draft', 'admin_pending', 'verified', 'rejected');
CREATE TYPE account_status_type AS ENUM ('active', 'suspended', 'deleted');
CREATE TYPE admin_role_type AS ENUM ('member', 'staff', 'admin', 'super_admin');

-- Reference Tables
CREATE TABLE ref_religions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE
);

CREATE TABLE ref_denominations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    religion_id UUID REFERENCES ref_religions(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL
);

CREATE TABLE ref_communities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE
);

CREATE TABLE ref_countries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE
);

CREATE TABLE ref_districts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_id UUID REFERENCES ref_countries(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL
);

-- Profile Sequence for public_id
CREATE SEQUENCE profile_public_id_seq START 1;

-- Profiles
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    public_id VARCHAR UNIQUE NOT NULL DEFAULT ('TB' || LPAD(nextval('profile_public_id_seq')::text, 6, '0')),
    owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_by_admin_id UUID,
    
    profile_created_for VARCHAR,
    gender VARCHAR,
    first_name VARCHAR,
    last_name VARCHAR,
    date_of_birth DATE,
    marital_status VARCHAR,
    height_cm SMALLINT,
    mother_tongue VARCHAR,
    
    religion_id UUID REFERENCES ref_religions(id),
    denomination_id UUID REFERENCES ref_denominations(id),
    community_id UUID REFERENCES ref_communities(id),
    sub_community VARCHAR,
    
    current_country VARCHAR,
    current_district VARCHAR,
    current_city VARCHAR,
    hometown VARCHAR,
    family_origin VARCHAR,
    
    bio TEXT,
    expectations_text TEXT,
    
    registration_step SMALLINT DEFAULT 1,
    registration_completed_at TIMESTAMPTZ,
    
    registration_status registration_status_type DEFAULT 'draft',
    verification_status verification_status_type DEFAULT 'draft',
    account_status account_status_type DEFAULT 'active',
    
    searchable BOOLEAN DEFAULT false,
    profile_completion SMALLINT DEFAULT 0,
    
    verified_at TIMESTAMPTZ,
    verified_by UUID,
    deleted_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profile Private
CREATE TABLE profile_private (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    contact_email VARCHAR,
    phone VARCHAR,
    alternate_phone VARCHAR,
    full_address TEXT,
    identity_document_type VARCHAR,
    identity_document_last4 VARCHAR,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profile Sub-tables
CREATE TABLE profile_education (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    qualification_level VARCHAR,
    degree VARCHAR,
    institution VARCHAR,
    graduation_year SMALLINT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE profile_employment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    employment_status VARCHAR,
    occupation VARCHAR,
    job_title VARCHAR,
    industry VARCHAR,
    employer VARCHAR,
    income_range VARCHAR,
    income_visibility VARCHAR,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE profile_family (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    father_status VARCHAR,
    father_occupation VARCHAR,
    mother_status VARCHAR,
    mother_occupation VARCHAR,
    siblings_count SMALLINT,
    family_location VARCHAR,
    family_values VARCHAR,
    family_description TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE profile_horoscope (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    birth_date DATE,
    birth_time TIME,
    birth_place VARCHAR,
    rasi VARCHAR,
    nakshatra VARCHAR,
    dosham VARCHAR,
    horoscope_object_key VARCHAR,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Partner Preferences
CREATE TABLE partner_preferences (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    age_min SMALLINT,
    age_max SMALLINT,
    height_min_cm SMALLINT,
    height_max_cm SMALLINT,
    marital_statuses TEXT[],
    religion_ids UUID[],
    community_ids UUID[],
    countries TEXT[],
    districts TEXT[],
    education_levels TEXT[],
    occupations TEXT[],
    mother_tongues TEXT[],
    relocation_preference VARCHAR,
    horoscope_required BOOLEAN,
    diet_preferences TEXT[],
    smoking_preference VARCHAR,
    drinking_preference VARCHAR,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profile Photos
CREATE TABLE profile_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    object_key VARCHAR NOT NULL,
    mime_type VARCHAR,
    file_size INTEGER,
    position SMALLINT,
    is_primary BOOLEAN DEFAULT false,
    visibility VARCHAR,
    moderation_status VARCHAR,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Interests
CREATE TABLE interests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    receiver_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    status VARCHAR DEFAULT 'pending',
    admin_status VARCHAR,
    created_at TIMESTAMPTZ DEFAULT now(),
    receiver_notified_at TIMESTAMPTZ,
    admin_notified_at TIMESTAMPTZ,
    contacted_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    UNIQUE(sender_profile_id, receiver_profile_id),
    CHECK (sender_profile_id != receiver_profile_id)
);

-- Favourites
CREATE TABLE favourites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(owner_profile_id, target_profile_id),
    CHECK (owner_profile_id != target_profile_id)
);

-- Admin & Verification
CREATE TABLE verification_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    reviewed_by UUID REFERENCES auth.users(id),
    decision VARCHAR,
    reason TEXT,
    review_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE admin_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    admin_id UUID REFERENCES auth.users(id),
    note TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE profile_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    changed_by UUID REFERENCES auth.users(id),
    old_status JSONB,
    new_status JSONB,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE verification_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    document_type VARCHAR NOT NULL,
    object_key VARCHAR NOT NULL,
    status VARCHAR DEFAULT 'pending',
    uploaded_at TIMESTAMPTZ DEFAULT now(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id)
);

-- Admin Users
CREATE TABLE admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role admin_role_type NOT NULL DEFAULT 'staff',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Audit & Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_user_id UUID REFERENCES auth.users(id),
    actor_role VARCHAR,
    action VARCHAR NOT NULL,
    entity_type VARCHAR NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    type VARCHAR NOT NULL,
    title VARCHAR NOT NULL,
    body TEXT,
    related_entity_id UUID,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE email_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient VARCHAR NOT NULL,
    email_type VARCHAR NOT NULL,
    related_entity_id UUID,
    resend_message_id VARCHAR,
    status VARCHAR,
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    failure_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_profile_private_updated_at BEFORE UPDATE ON profile_private FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_partner_preferences_updated_at BEFORE UPDATE ON partner_preferences FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Indexes
CREATE INDEX profiles_status_idx ON profiles(account_status, verification_status, searchable);
CREATE INDEX profiles_gender_idx ON profiles(gender);
CREATE INDEX profiles_dob_idx ON profiles(date_of_birth);
CREATE INDEX profiles_country_idx ON profiles(current_country);
CREATE INDEX profiles_district_idx ON profiles(current_district);
CREATE INDEX profiles_religion_idx ON profiles(religion_id);
CREATE INDEX profiles_community_idx ON profiles(community_id);
CREATE INDEX profiles_created_at_idx ON profiles(created_at DESC);

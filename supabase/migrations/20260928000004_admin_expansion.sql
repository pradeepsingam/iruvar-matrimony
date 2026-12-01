-- 1. Alter existing ref_ tables to add new standard columns
ALTER TABLE ref_religions ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
ALTER TABLE ref_religions ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE ref_religions ADD COLUMN IF NOT EXISTS slug VARCHAR;
ALTER TABLE ref_religions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE ref_religions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE ref_denominations ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
ALTER TABLE ref_denominations ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE ref_denominations ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE ref_denominations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE ref_communities ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
ALTER TABLE ref_communities ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE ref_communities ADD COLUMN IF NOT EXISTS slug VARCHAR;
ALTER TABLE ref_communities ADD COLUMN IF NOT EXISTS religion_id UUID REFERENCES ref_religions(id);
ALTER TABLE ref_communities ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE ref_communities ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE ref_countries ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
ALTER TABLE ref_countries ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE ref_countries ADD COLUMN IF NOT EXISTS iso_code VARCHAR;
ALTER TABLE ref_countries ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE ref_countries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE ref_districts ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;
ALTER TABLE ref_districts ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE ref_districts ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE ref_districts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- 2. Create New Reference Tables

CREATE TABLE IF NOT EXISTS ref_provinces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_id UUID REFERENCES ref_countries(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL,
    code VARCHAR,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE ref_districts ADD COLUMN IF NOT EXISTS province_id UUID REFERENCES ref_provinces(id) ON DELETE CASCADE;

CREATE TABLE IF NOT EXISTS ref_cities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_id UUID REFERENCES ref_countries(id) ON DELETE CASCADE,
    province_id UUID REFERENCES ref_provinces(id) ON DELETE CASCADE,
    district_id UUID REFERENCES ref_districts(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_sub_communities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_id UUID REFERENCES ref_communities(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_mother_tongues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    code VARCHAR,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_marital_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    slug VARCHAR,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_education_levels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    slug VARCHAR,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_education_fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_occupations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    category VARCHAR,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_industries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_employment_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_income_ranges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    currency VARCHAR DEFAULT 'LKR',
    minimum INT,
    maximum INT,
    display_label VARCHAR NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_profile_created_for (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_family_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_diet_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_smoking_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_drinking_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_relocation_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_rasi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ref_nakshatra (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rasi_id UUID REFERENCES ref_rasi(id),
    name VARCHAR NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE ref_provinces ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_sub_communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_mother_tongues ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_marital_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_education_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_education_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_occupations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_industries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_employment_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_income_ranges ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_profile_created_for ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_family_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_diet_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_smoking_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_drinking_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_relocation_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_rasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE ref_nakshatra ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access" ON ref_provinces FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_cities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_sub_communities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_mother_tongues FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_marital_statuses FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_education_levels FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_education_fields FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_occupations FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_industries FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_employment_statuses FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_income_ranges FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_profile_created_for FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_family_values FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_diet_options FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_smoking_options FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_drinking_options FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_relocation_options FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_rasi FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_nakshatra FOR SELECT USING (true);

CREATE POLICY "Public read access" ON ref_nakshatra FOR SELECT USING (true);

-- Adding RLS for existing ones if missing (just to be safe)
CREATE POLICY "Public read access" ON ref_religions FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_denominations FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_communities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_countries FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ref_districts FOR SELECT USING (true);

-- Fix admin_users RLS so admins can read their own role!
CREATE POLICY "Admins can view their own role" ON admin_users FOR SELECT USING (auth.uid() = id);

-- ROW LEVEL SECURITY (RLS) POLICIES

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_private ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_employment ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_family ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_horoscope ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE favourites ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- Note: Admin operations will be performed using the Supabase Service Role key
-- in trusted Next.js Server Actions, which automatically bypasses RLS.
-- The policies below define access for normal authenticated users (members).

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone." 
ON profiles FOR SELECT 
USING (
  account_status = 'active' AND 
  verification_status = 'verified' AND 
  searchable = true
);

CREATE POLICY "Users can view own profile." 
ON profiles FOR SELECT 
USING (auth.uid() = owner_user_id);

CREATE POLICY "Users can update own profile." 
ON profiles FOR UPDATE 
USING (auth.uid() = owner_user_id);

CREATE POLICY "Users can insert own profile." 
ON profiles FOR INSERT 
WITH CHECK (auth.uid() = owner_user_id);

-- Profile Private
CREATE POLICY "Users can view own private data." 
ON profile_private FOR SELECT 
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Users can update own private data." 
ON profile_private FOR UPDATE 
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Users can insert own private data." 
ON profile_private FOR INSERT 
WITH CHECK (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

-- Profile Photos
CREATE POLICY "Public photos viewable by everyone."
ON profile_photos FOR SELECT 
USING (profile_id IN (SELECT id FROM profiles WHERE account_status = 'active' AND verification_status = 'verified' AND searchable = true) OR profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Owner manage photos."
ON profile_photos FOR ALL
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

-- Dependent Tables (Education, Employment, Family, Horoscope, Preferences)
-- View policy applies to public access if profile is public, OR owner access.
-- We'll allow public view for these tables if the profile is public.
CREATE POLICY "Public profile details viewable by everyone."
ON profile_education FOR SELECT 
USING (profile_id IN (SELECT id FROM profiles WHERE account_status = 'active' AND verification_status = 'verified' AND searchable = true) OR profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Owner manage education."
ON profile_education FOR ALL
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

-- Apply similarly to Employment, Family, Preferences
-- (Horoscope is usually private, requested via interest or admin)
CREATE POLICY "Public profile details viewable by everyone (Employment)."
ON profile_employment FOR SELECT 
USING (profile_id IN (SELECT id FROM profiles WHERE account_status = 'active' AND verification_status = 'verified' AND searchable = true) OR profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Owner manage employment."
ON profile_employment FOR ALL
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Public profile details viewable by everyone (Family)."
ON profile_family FOR SELECT 
USING (profile_id IN (SELECT id FROM profiles WHERE account_status = 'active' AND verification_status = 'verified' AND searchable = true) OR profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Owner manage family."
ON profile_family FOR ALL
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Owner manage horoscope."
ON profile_horoscope FOR ALL
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

CREATE POLICY "Owner manage preferences."
ON partner_preferences FOR ALL
USING (profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

-- Favourites
CREATE POLICY "Users can manage own favourites."
ON favourites FOR ALL 
USING (owner_profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()));

-- Interests
CREATE POLICY "Users can view interests they sent or received."
ON interests FOR SELECT 
USING (
  sender_profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid()) OR
  receiver_profile_id IN (SELECT id FROM profiles WHERE owner_user_id = auth.uid())
);
-- Inserts/Updates to interests are restricted to server actions for validation.


-- SEED DATA FOR SRI LANKAN TAMIL CONTEXT

INSERT INTO ref_religions (name) VALUES 
('Hinduism'), 
('Christianity'), 
('Islam');

INSERT INTO ref_denominations (religion_id, name)
SELECT id, 'Roman Catholic' FROM ref_religions WHERE name = 'Christianity';
INSERT INTO ref_denominations (religion_id, name)
SELECT id, 'Protestant' FROM ref_religions WHERE name = 'Christianity';

INSERT INTO ref_communities (name) VALUES 
('Vellalar'),
('Karaiyar'),
('Mukkuvar'),
('Chettiar'),
('Other');

INSERT INTO ref_countries (name) VALUES 
('Sri Lanka'),
('Canada'),
('United Kingdom'),
('Australia'),
('India'),
('United States'),
('France'),
('Germany'),
('Switzerland');

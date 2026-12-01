-- Migration: Add show_on_homepage to profiles
-- Table: profiles
-- Description: Allows administrators to designate member profiles to be featured publicly on the homepage cards showcase with pagination.

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT false;

-- Create an index for quickly querying profiles enabled for homepage showcase
CREATE INDEX IF NOT EXISTS idx_profiles_show_on_homepage ON profiles (show_on_homepage) WHERE show_on_homepage = true;

-- Update RLS if needed: Public can read basic profile details for homepage featured members
-- (Existing public read policies may already allow this or service client can be used for public landing page)

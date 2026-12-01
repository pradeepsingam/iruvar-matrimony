-- Migration: Success Stories System
-- Table: success_stories
-- Description: Stores matrimonial success stories created by administrators with heading, description, contents, photo gallery, published date, and visibility.

CREATE TABLE IF NOT EXISTS success_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    heading VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    contents TEXT NOT NULL,
    photos JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of photo objects: [{ key, url, name, size, type }]
    published_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_success_stories_date ON success_stories (published_date DESC);
CREATE INDEX IF NOT EXISTS idx_success_stories_hidden ON success_stories (is_hidden);
CREATE INDEX IF NOT EXISTS idx_success_stories_created ON success_stories (created_at DESC);

-- Enable Row Level Security
ALTER TABLE success_stories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Public read published success stories" ON success_stories;
DROP POLICY IF EXISTS "Admin full access to success stories" ON success_stories;

-- Public can only view stories that are NOT hidden
CREATE POLICY "Public read published success stories" ON success_stories
    FOR SELECT USING (is_hidden = false);

-- Admins and staff have full management access
CREATE POLICY "Admin full access to success stories" ON success_stories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_users
            WHERE admin_users.id = auth.uid()
            AND admin_users.role IN ('staff', 'admin', 'super_admin')
        )
    );

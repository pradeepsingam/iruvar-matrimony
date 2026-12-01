-- Site-wide settings edited from Admin → System → Settings.
-- One row per setting; values are JSON so booleans, numbers and text share a table.
CREATE TABLE IF NOT EXISTS site_settings (
    key VARCHAR PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now(),
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Read and written only by the server with the service role key.
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

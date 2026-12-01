"use client"

import { useState } from "react"
import { Copy, Check, Database, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SqlMigrationModalProps {
  isOpen: boolean
  onClose: () => void
}

const SQL_MIGRATION = `-- Run this in your Supabase Dashboard SQL Editor
-- (https://supabase.com/dashboard/project/_/sql)

CREATE TABLE IF NOT EXISTS success_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    heading VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    contents TEXT NOT NULL,
    photos JSONB NOT NULL DEFAULT '[]'::jsonb,
    published_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_success_stories_date ON success_stories (published_date DESC);
CREATE INDEX IF NOT EXISTS idx_success_stories_hidden ON success_stories (is_hidden);
CREATE INDEX IF NOT EXISTS idx_success_stories_created ON success_stories (created_at DESC);

ALTER TABLE success_stories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published success stories" ON success_stories;
DROP POLICY IF EXISTS "Admin full access to success stories" ON success_stories;

CREATE POLICY "Public read published success stories" ON success_stories
    FOR SELECT USING (is_hidden = false);

CREATE POLICY "Admin full access to success stories" ON success_stories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_users
            WHERE admin_users.id = auth.uid()
            AND admin_users.role IN ('staff', 'admin', 'super_admin')
        )
    );`

export function SqlMigrationModal({ isOpen, onClose }: SqlMigrationModalProps) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SQL_MIGRATION)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // fallback
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg max-w-2xl w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2 text-[var(--color-primary)]">
            <Database className="w-5 h-5 text-[var(--color-secondary-gold)]" />
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary-text)]">
              Supabase SQL Migration
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)] rounded-md hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <p className="text-sm text-[var(--color-muted-text)]">
            To enable PostgreSQL persistence directly in Supabase, run this script once in your{" "}
            <span className="font-semibold text-[var(--color-primary-text)]">Supabase Dashboard &rarr; SQL Editor</span>.
            In the meantime, stories are safely stored in your application's data store.
          </p>

          <div className="relative">
            <pre className="p-4 bg-neutral-900 text-neutral-100 text-xs font-mono rounded-md overflow-x-auto border border-neutral-800 leading-relaxed max-h-72">
              {SQL_MIGRATION}
            </pre>
            <button
              onClick={handleCopy}
              className="absolute top-2 right-2 px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs rounded flex items-center gap-1.5 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-background)] flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleCopy} className="gap-2">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied to Clipboard" : "Copy Migration"}
          </Button>
        </div>
      </div>
    </div>
  )
}

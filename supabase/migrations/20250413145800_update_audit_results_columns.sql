-- Refactoring Plan: Update on_page_audit_results table

-- Drop the page_is_broken column as it was unused and is covered by other checks
ALTER TABLE public.on_page_audit_results
DROP COLUMN IF EXISTS page_is_broken;

-- Add target_url column (ensure it exists, required for API calls)
-- Assuming it might not have been added in previous migrations
ALTER TABLE public.on_page_audit_results
ADD COLUMN IF NOT EXISTS target_url text;

-- Add columns for new issue types identified in the refactoring plan
ALTER TABLE public.on_page_audit_results
ADD COLUMN IF NOT EXISTS missing_h1_pages jsonb,
ADD COLUMN IF NOT EXISTS deprecated_html_pages jsonb,
ADD COLUMN IF NOT EXISTS duplicate_meta_pages jsonb;

-- Note: RLS policies might need review/update for these new columns separately.
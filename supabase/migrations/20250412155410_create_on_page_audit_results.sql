-- Create schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS public;

-- Set search path
SET search_path TO public;

-- Create on_page_audit_results table
CREATE TABLE IF NOT EXISTS public.on_page_audit_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    data_for_seo_task_id TEXT NOT NULL,
    target TEXT NOT NULL,
    target_url TEXT NOT NULL,
    crawl_limit INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    summary JSONB NULL,
    all_pages JSONB NULL,
    pages_no_title JSONB NULL,
    pages_no_description JSONB NULL,
    pages_title_too_short JSONB NULL,
    pages_title_too_long JSONB NULL,
    pages_low_content_rate JSONB NULL,
    pages_low_character_count JSONB NULL,
    pages_no_h1_tag JSONB NULL,
    pages_is_broken JSONB NULL,
    pages_is_4xx_code JSONB NULL,
    pages_is_5xx_code JSONB NULL,
    pages_is_orphan_page JSONB NULL,
    pages_redirect_chain JSONB NULL,
    pages_has_links_to_redirects JSONB NULL,
    pages_https_to_http_links JSONB NULL,
    pages_duplicate_meta_tags JSONB NULL,
    all_resources JSONB NULL,
    resources_no_image_alt JSONB NULL,
    resources_broken JSONB NULL,
    pages_no_image_title JSONB NULL
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_on_page_audit_results_user_id ON public.on_page_audit_results(user_id);
CREATE INDEX IF NOT EXISTS idx_on_page_audit_results_status ON public.on_page_audit_results(status);
CREATE INDEX IF NOT EXISTS idx_on_page_audit_results_created_at ON public.on_page_audit_results(created_at);

-- Add RLS policies
ALTER TABLE public.on_page_audit_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own audit results"
    ON public.on_page_audit_results
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own audit results"
    ON public.on_page_audit_results
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own audit results"
    ON public.on_page_audit_results
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own audit results"
    ON public.on_page_audit_results
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);
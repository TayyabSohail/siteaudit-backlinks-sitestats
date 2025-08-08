-- Migration: Add missing audit columns for comprehensive SEO analysis
-- Date: 2025-08-08
-- Purpose: Add columns to capture all issue types that Clicks.so reports

-- Add missing audit result columns
ALTER TABLE public.on_page_audit_results 
ADD COLUMN IF NOT EXISTS is_https_results JSONB,
ADD COLUMN IF NOT EXISTS lorem_ipsum_results JSONB,
ADD COLUMN IF NOT EXISTS low_readability_results JSONB,
ADD COLUMN IF NOT EXISTS seo_friendly_url_results JSONB,
ADD COLUMN IF NOT EXISTS has_html_doctype_results JSONB,
ADD COLUMN IF NOT EXISTS irrelevant_title_results JSONB,
ADD COLUMN IF NOT EXISTS irrelevant_description_results JSONB,
ADD COLUMN IF NOT EXISTS flesch_kincaid_readability_results JSONB,
ADD COLUMN IF NOT EXISTS site_health_score INTEGER,
ADD COLUMN IF NOT EXISTS audit_metadata JSONB;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_audit_is_https ON public.on_page_audit_results((is_https_results IS NOT NULL));
CREATE INDEX IF NOT EXISTS idx_audit_health_score ON public.on_page_audit_results(site_health_score);

-- Add comment documentation
COMMENT ON COLUMN public.on_page_audit_results.is_https_results IS 'Pages not served over HTTPS (critical security issue)';
COMMENT ON COLUMN public.on_page_audit_results.lorem_ipsum_results IS 'Pages containing Lorem Ipsum placeholder text';
COMMENT ON COLUMN public.on_page_audit_results.low_readability_results IS 'Pages with poor readability scores';
COMMENT ON COLUMN public.on_page_audit_results.seo_friendly_url_results IS 'Pages with non-SEO-friendly URLs';
COMMENT ON COLUMN public.on_page_audit_results.has_html_doctype_results IS 'Pages missing HTML doctype declaration';
COMMENT ON COLUMN public.on_page_audit_results.irrelevant_title_results IS 'Pages with irrelevant title tags';
COMMENT ON COLUMN public.on_page_audit_results.irrelevant_description_results IS 'Pages with irrelevant meta descriptions';
COMMENT ON COLUMN public.on_page_audit_results.flesch_kincaid_readability_results IS 'Detailed readability scores for all pages';
COMMENT ON COLUMN public.on_page_audit_results.site_health_score IS 'Overall site health score (0-100)';
COMMENT ON COLUMN public.on_page_audit_results.audit_metadata IS 'Additional metadata including timestamps, thresholds, and configuration';
-- Add missing SEO-friendly URL and other result columns
ALTER TABLE public.on_page_audit_results 
ADD COLUMN IF NOT EXISTS seo_friendly_url_keywords_check_results JSONB,
ADD COLUMN IF NOT EXISTS seo_friendly_url_characters_check_results JSONB,
ADD COLUMN IF NOT EXISTS seo_friendly_url_dynamic_check_results JSONB,
ADD COLUMN IF NOT EXISTS seo_friendly_url_relative_length_check_results JSONB,
ADD COLUMN IF NOT EXISTS is_redirect_results JSONB,
ADD COLUMN IF NOT EXISTS no_content_encoding_results JSONB;
-- Add missing columns for additional issue types
ALTER TABLE public.on_page_audit_results
ADD COLUMN IF NOT EXISTS canonical_results jsonb,
ADD COLUMN IF NOT EXISTS title_too_short_results jsonb,
ADD COLUMN IF NOT EXISTS title_too_long_results jsonb,
ADD COLUMN IF NOT EXISTS high_loading_time_results jsonb,
ADD COLUMN IF NOT EXISTS high_waiting_time_results jsonb,
ADD COLUMN IF NOT EXISTS has_render_blocking_resources_results jsonb,
ADD COLUMN IF NOT EXISTS low_content_rate_results jsonb,
ADD COLUMN IF NOT EXISTS duplicate_content_results jsonb,
ADD COLUMN IF NOT EXISTS duplicate_title_results jsonb,
ADD COLUMN IF NOT EXISTS low_character_count_results jsonb,
ADD COLUMN IF NOT EXISTS deprecated_html_tags_results jsonb,
ADD COLUMN IF NOT EXISTS redirect_chain_results jsonb,
ADD COLUMN IF NOT EXISTS https_to_http_links_results jsonb,
ADD COLUMN IF NOT EXISTS has_links_to_redirects_results jsonb,
ADD COLUMN IF NOT EXISTS broken_resources_results jsonb,
ADD COLUMN IF NOT EXISTS pages_duplicate_meta_tags_results jsonb,
ADD COLUMN IF NOT EXISTS duplicate_title_tag_results jsonb;

COMMENT ON COLUMN public.on_page_audit_results.canonical_results IS 'Pages with canonical link elements';
COMMENT ON COLUMN public.on_page_audit_results.title_too_short_results IS 'Pages with titles too short to be effective';
COMMENT ON COLUMN public.on_page_audit_results.title_too_long_results IS 'Pages with titles exceeding recommended length';
COMMENT ON COLUMN public.on_page_audit_results.high_loading_time_results IS 'Pages with slow loading performance';
COMMENT ON COLUMN public.on_page_audit_results.high_waiting_time_results IS 'Pages with slow server response time (TTFB)';
COMMENT ON COLUMN public.on_page_audit_results.has_render_blocking_resources_results IS 'Pages with resources that block rendering';
COMMENT ON COLUMN public.on_page_audit_results.low_content_rate_results IS 'Pages with low text-to-HTML ratio';
COMMENT ON COLUMN public.on_page_audit_results.duplicate_content_results IS 'Pages with duplicate content';
COMMENT ON COLUMN public.on_page_audit_results.duplicate_title_results IS 'Pages with duplicate title tags';
COMMENT ON COLUMN public.on_page_audit_results.low_character_count_results IS 'Pages with insufficient text content';
COMMENT ON COLUMN public.on_page_audit_results.deprecated_html_tags_results IS 'Pages using deprecated HTML tags';
COMMENT ON COLUMN public.on_page_audit_results.redirect_chain_results IS 'Pages with redirect chains';
COMMENT ON COLUMN public.on_page_audit_results.https_to_http_links_results IS 'Secure pages linking to non-secure resources';
COMMENT ON COLUMN public.on_page_audit_results.has_links_to_redirects_results IS 'Pages linking to redirecting pages';
COMMENT ON COLUMN public.on_page_audit_results.broken_resources_results IS 'Pages with broken resources';
COMMENT ON COLUMN public.on_page_audit_results.pages_duplicate_meta_tags_results IS 'Pages with duplicate meta tags';
COMMENT ON COLUMN public.on_page_audit_results.duplicate_title_tag_results IS 'Pages with duplicate title tags';
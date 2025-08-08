-- Add columns to store detailed results from specific API checks
ALTER TABLE public.on_page_audit_results
ADD COLUMN IF NOT EXISTS pages_no_title_results jsonb,
ADD COLUMN IF NOT EXISTS pages_no_description_results jsonb,
ADD COLUMN IF NOT EXISTS pages_no_h1_tag_results jsonb,
ADD COLUMN IF NOT EXISTS pages_is_4xx_code_results jsonb,
ADD COLUMN IF NOT EXISTS pages_is_5xx_code_results jsonb,
ADD COLUMN IF NOT EXISTS broken_links_results jsonb,
ADD COLUMN IF NOT EXISTS pages_is_orphan_page_results jsonb,
ADD COLUMN IF NOT EXISTS non_indexable_pages_results jsonb,
ADD COLUMN IF NOT EXISTS resources_no_image_alt_results jsonb,
ADD COLUMN IF NOT EXISTS resources_no_image_title_results jsonb,
ADD COLUMN IF NOT EXISTS duplicate_meta_descriptions_results jsonb;

-- Optional: Add column for duplicate titles if that check is enabled later
-- ADD COLUMN IF NOT EXISTS duplicate_title_results jsonb;

-- Note: RLS policies might need review/update for these new columns separately.
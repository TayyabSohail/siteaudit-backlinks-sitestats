-- Drop the old, redundant column with the underscore
ALTER TABLE public.on_page_audit_results
DROP COLUMN IF EXISTS data_for_seo_task_id;
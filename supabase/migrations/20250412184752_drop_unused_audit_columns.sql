-- Drop unused columns from on_page_audit_results

ALTER TABLE public.on_page_audit_results
DROP COLUMN IF EXISTS domain_info,
DROP COLUMN IF EXISTS onpage_score;
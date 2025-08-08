-- Add dataforseo_task_id column to on_page_audit_results
ALTER TABLE on_page_audit_results
ADD COLUMN dataforseo_task_id text;
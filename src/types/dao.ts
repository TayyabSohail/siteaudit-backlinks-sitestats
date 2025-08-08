import { Json } from './supabase'; // Assuming Json type is defined in supabase types

// Represents the structure of a row fetched from the on_page_audit_results table
export interface AuditResultDAO {
  id: string; // UUID
  user_id: string; // UUID
  data_for_seo_task_id: string; // TEXT
  target: string; // TEXT
  crawl_limit: number | null; // INTEGER
  status: string; // TEXT (e.g., queued, processing, complete, failed)
  error_message: string | null; // TEXT
  created_at: string; // TIMESTAMP
  completed_at: string | null; // TIMESTAMP
  summary: Json | null; // JSONB - Structure depends on DFS API
  domain_info: Json | null; // JSONB
  onpage_score: number | null; // NUMERIC
  all_pages: Json | null; // JSONB
  all_resources: Json | null; // JSONB
  pages_no_title: Json | null; // JSONB
  pages_no_description: Json | null; // JSONB
  pages_title_too_short: Json | null; // JSONB
  pages_title_too_long: Json | null; // JSONB
  pages_low_content_rate: Json | null; // JSONB
  pages_low_character_count: Json | null; // JSONB
  pages_no_h1_tag: Json | null; // JSONB
  pages_is_broken: Json | null; // JSONB
  pages_is_4xx_code: Json | null; // JSONB
  pages_is_5xx_code: Json | null; // JSONB
  pages_is_orphan_page: Json | null; // JSONB
  pages_redirect_chain: Json | null; // JSONB
  pages_has_links_to_redirects: Json | null; // JSONB
  pages_https_to_http_links: Json | null; // JSONB
  pages_duplicate_meta_tags: Json | null; // JSONB
  resources_no_image_alt: Json | null; // JSONB
  resources_broken: Json | null; // JSONB
  pages_by_resource: Json | null; // JSONB
  duplicate_title_tags: Json | null; // JSONB
  duplicate_meta_descriptions: Json | null; // JSONB
  broken_links: Json | null; // JSONB
  redirect_chains: Json | null; // JSONB
  non_indexable_pages: Json | null; // JSONB
  pages_is_https: Json | null; // JSONB - New key for HTTPS check
}

// You might want more specific types for the JSONB columns later
// e.g., interface DfsSummaryData { status: string; data: any; ... }
// and then use summary: DfsSummaryData | null;

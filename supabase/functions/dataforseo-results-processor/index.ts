// BACKUP: Sandeep's original version - saved 2025-08-07
// supabase/functions/dataforseo-results-processor/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
// --- Environment Variables ---
// --- Environment Variables ---
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const DATAFORSEO_LOGIN = Deno.env.get('DATAFORSEO_LOGIN') ?? '';
const DATAFORSEO_PASSWORD = Deno.env.get('DATAFORSEO_PASSWORD') ?? '';
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !DATAFORSEO_LOGIN || !DATAFORSEO_PASSWORD) {
  console.error('CRITICAL: Missing required environment variables. Function cannot operate.');
  console.error(`SUPABASE_URL: ${SUPABASE_URL ? '✓' : '✗'}`);
  console.error(`SUPABASE_SERVICE_ROLE_KEY: ${SUPABASE_SERVICE_ROLE_KEY ? '✓' : '✗'}`);
  console.error(`DATAFORSEO_LOGIN: ${DATAFORSEO_LOGIN ? '✓' : '✗'}`);
  console.error(`DATAFORSEO_PASSWORD: ${DATAFORSEO_PASSWORD ? '✓' : '✗'}`);
  throw new Error('Missing required environment variables');
}
const DFS_API_BASE = 'https://api.dataforseo.com/v3';
const API_CALL_TIMEOUT = 30000; // 30 seconds
const DFS_AUTH_HEADER = 'Basic ' + btoa(DATAFORSEO_LOGIN + ':' + DATAFORSEO_PASSWORD);
// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// --- Issue Severity Classification ---
// Based on comparison with Clicks.so industry standards
const ISSUE_SEVERITY = {
  critical: [
    "is_http",           // HTTP instead of HTTPS (security/SEO penalty)
    "no_image_alt",      // Missing image alt tags (accessibility/SEO)
    "no_description"     // Missing meta descriptions (SERP CTR)
  ],
  warning: [
    "low_character_count",    // Thin content pages
    "low_readability_rate"    // Content readability issues
  ],
  info: [
    "is_https",                              // Likely duplicate of is_http
    "canonical",                             // Often false positives
    "no_image_title",                        // Not SEO critical
    "has_html_doctype",                      // Technical, minimal impact
    "low_content_rate",                      // Often false positive
    "meta_charset_consistency",              // Modern browsers handle gracefully
    "has_render_blocking_resources",         // Performance, not SEO
    "seo_friendly_url",                      // Often false positive
    "seo_friendly_url_dynamic_check",        // Technical optimization
    "seo_friendly_url_keywords_check",       // Often false positive  
    "seo_friendly_url_characters_check",     // Often false positive
    "seo_friendly_url_relative_length_check" // Technical optimization
  ]
};

function classifyIssueSeverity(checkName: string): 'critical' | 'warning' | 'info' {
  if (ISSUE_SEVERITY.critical.includes(checkName)) return 'critical';
  if (ISSUE_SEVERITY.warning.includes(checkName)) return 'warning';
  return 'info';
}
// --- API Call Sequence Definition ---
// Defines the detailed API calls to make when the main task is finished
const detailedApiCallSequence = [
  {
    "id": "title_too_short",
    "endpoint": "/on_page/pages",
    "targetColumn": "title_too_short_results",
    "severity": "info",
    "body": [
      [
        "checks.title_too_short",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "title_too_long",
    "endpoint": "/on_page/pages",
    "targetColumn": "title_too_long_results",
    "severity": "info",
    "body": [
      [
        "checks.title_too_long",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "low_content_rate",
    "endpoint": "/on_page/pages",
    "targetColumn": "low_content_rate_results",
    "severity": "info",
    "body": [
      [
        "checks.low_content_rate",
        "=",
        false  // FIXED: false = low content rate issues (should show as passed test if 0)
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "low_character_count",
    "endpoint": "/on_page/pages",
    "targetColumn": "low_character_count_results",
    "severity": "warning",
    "body": [
      [
        "checks.low_character_count",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_broken",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_is_broken_results",
    "severity": "info",
    "body": [
      [
        "checks.is_broken",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "redirect_chain",
    "endpoint": "/on_page/pages",
    "targetColumn": "redirect_chain_results",
    "severity": "info",
    "body": [
      [
        "checks.redirect_chain",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "has_links_to_redirects",
    "endpoint": "/on_page/pages",
    "targetColumn": "has_links_to_redirects_results",
    "severity": "info",
    "body": [
      [
        "checks.has_links_to_redirects",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "https_to_http_links",
    "endpoint": "/on_page/pages",
    "targetColumn": "https_to_http_links_results",
    "severity": "info",
    "body": [
      [
        "checks.https_to_http_links",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "broken_resources",
    "endpoint": "/on_page/pages",
    "targetColumn": "broken_resources_results",
    "severity": "info",
    "body": [
      [
        "checks.broken_resources",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "duplicate_title_tag",
    "endpoint": "/on_page/pages",
    "targetColumn": "duplicate_title_tag_results",
    "severity": "info",
    "body": [
      [
        "checks.duplicate_title_tag",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "duplicate_meta_tags",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_duplicate_meta_tags_results",
    "severity": "info",
    "body": [
      [
        "checks.duplicate_meta_tags",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "no_title",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_no_title_results",
    "severity": "info",
    "body": [
      [
        "checks.no_title",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "no_description",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_no_description_results",
    "severity": "critical",
    "body": [
      [
        "checks.no_description",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "no_h1_tag",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_no_h1_tag_results",
    "severity": "info",
    "body": [
      [
        "checks.no_h1_tag",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_4xx_code",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_is_4xx_code_results",
    "severity": "info",
    "body": [
      [
        "checks.is_4xx_code",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_5xx_code",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_is_5xx_code_results",
    "severity": "info",
    "body": [
      [
        "checks.is_5xx_code",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "broken_links",
    "endpoint": "/on_page/pages",
    "targetColumn": "broken_links_results",
    "severity": "info",
    "body": [
      [
        "checks.broken_links",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "duplicate_description",
    "endpoint": "/on_page/pages",
    "targetColumn": "duplicate_description_results",
    "severity": "info",
    "body": [
      [
        "checks.duplicate_description",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_orphan_page",
    "endpoint": "/on_page/pages",
    "targetColumn": "pages_is_orphan_page_results",
    "severity": "info",
    "body": [
      [
        "checks.is_orphan_page",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "non_indexable",
    "endpoint": "/on_page/pages",
    "targetColumn": "non_indexable_pages_results",
    "severity": "info",
    "body": [
      [
        "checks.non_indexable",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "no_image_alt",
    "endpoint": "/on_page/pages",
    "targetColumn": "resources_no_image_alt_results",
    "severity": "critical",
    "body": [
      [
        "checks.no_image_alt",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "no_image_title",
    "endpoint": "/on_page/resources",
    "targetColumn": "resources_no_image_title_results",
    "severity": "info",
    "filters": [
      ["resource_type", "=", "image"]
    ],
    "requiresTarget": false,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "deprecated_html_tags",
    "endpoint": "/on_page/pages",
    "targetColumn": "deprecated_html_tags_results",
    "severity": "info",
    "body": [
      [
        "checks.deprecated_html_tags",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "duplicate_description",
    "endpoint": "/on_page/duplicate_tags",
    "targetColumn": "duplicate_meta_descriptions_results",
    "severity": "info",
    "body": [
      [
        "checks.duplicate_description",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  // Additional issue types that were missing
  {
    "id": "canonical",
    "endpoint": "/on_page/pages",
    "targetColumn": "canonical_results",
    "severity": "info",
    "body": [
      [
        "checks.canonical",
        "=",
        false  // FIXED: false = canonical issues (should show as passed test if 0)
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "high_loading_time",
    "endpoint": "/on_page/pages",
    "targetColumn": "high_loading_time_results",
    "severity": "info",
    "body": [
      [
        "checks.high_loading_time",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "high_waiting_time",
    "endpoint": "/on_page/pages",
    "targetColumn": "high_waiting_time_results",
    "severity": "info",
    "body": [
      [
        "checks.high_waiting_time",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "has_render_blocking_resources",
    "endpoint": "/on_page/pages",
    "targetColumn": "has_render_blocking_resources_results",
    "severity": "info",
    "body": [
      [
        "checks.has_render_blocking_resources",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  // New checks added for parity with Clicks.so
  {
    "id": "is_http", 
    "endpoint": "/on_page/pages",
    "targetColumn": "is_http_results",
    "severity": "critical",
    "body": [
      [
        "checks.is_http",
        "=", 
        true  // Pages using HTTP (insecure)
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_https",
    "endpoint": "/on_page/pages",
    "targetColumn": "is_https_results",
    "severity": "info",
    "body": [
      [
        "checks.is_https",
        "=",
        false
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "lorem_ipsum",
    "endpoint": "/on_page/pages",
    "targetColumn": "lorem_ipsum_results",
    "severity": "info",
    "body": [
      [
        "checks.lorem_ipsum",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "low_readability_rate",
    "endpoint": "/on_page/pages",
    "targetColumn": "low_readability_results",
    "severity": "warning",
    "body": [
      [
        "checks.low_readability_rate",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "seo_friendly_url",
    "endpoint": "/on_page/pages",
    "targetColumn": "seo_friendly_url_results",
    "severity": "info",
    "body": [
      [
        "checks.seo_friendly_url",
        "=",
        true  // FIXED: Inverted logic
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "has_html_doctype",
    "endpoint": "/on_page/pages",
    "targetColumn": "has_html_doctype_results",
    "severity": "info",
    "body": [
      [
        "checks.has_html_doctype",
        "=",
        false  // FIXED: false = missing doctype (should show as passed test if 0)
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "irrelevant_title",
    "endpoint": "/on_page/pages",
    "targetColumn": "irrelevant_title_results",
    "severity": "info",
    "body": [
      [
        "checks.irrelevant_title",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "irrelevant_description",
    "endpoint": "/on_page/pages",
    "targetColumn": "irrelevant_description_results",
    "severity": "info",
    "body": [
      [
        "checks.irrelevant_description",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "flesch_kincaid_readability",
    "endpoint": "/on_page/pages",
    "targetColumn": "flesch_kincaid_readability_results",
    "severity": "info",
    "body": [
      [
        "flesch_kincaid_readability_index",
        "<",
        15
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  // SEO-friendly URL sub-checks (no requiresTarget needed for filtering)
  {
    "id": "seo_friendly_url_keywords_check",
    "endpoint": "/on_page/pages",
    "targetColumn": "seo_friendly_url_keywords_check_results",
    "severity": "info",
    "body": [
      [
        "checks.seo_friendly_url_keywords_check",
        "=",
        true  // FIXED: Inverted logic
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "seo_friendly_url_characters_check",
    "endpoint": "/on_page/pages",
    "targetColumn": "seo_friendly_url_characters_check_results",
    "severity": "info",
    "body": [
      [
        "checks.seo_friendly_url_characters_check",
        "=",
        true  // FIXED: Inverted logic
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "seo_friendly_url_dynamic_check",
    "endpoint": "/on_page/pages",
    "targetColumn": "seo_friendly_url_dynamic_check_results",
    "severity": "info",
    "body": [
      [
        "checks.seo_friendly_url_dynamic_check",
        "=",
        true  // FIXED: Inverted logic
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "seo_friendly_url_relative_length_check",
    "endpoint": "/on_page/pages",
    "targetColumn": "seo_friendly_url_relative_length_check_results",
    "severity": "info",
    "body": [
      [
        "checks.seo_friendly_url_relative_length_check",
        "=",
        true  // FIXED: Inverted logic
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_redirect",
    "endpoint": "/on_page/pages",
    "targetColumn": "is_redirect_results",
    "severity": "info",
    "body": [
      [
        "checks.is_redirect",
        "=",
        true
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "no_content_encoding",
    "endpoint": "/on_page/pages",
    "targetColumn": "no_content_encoding_results",
    "severity": "info",
    "body": [
      [
        "checks.no_content_encoding",
        "=",
        true
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "is_www",
    "endpoint": "/on_page/pages",
    "targetColumn": "is_www_results",
    "severity": "info",
    "body": [
      [
        "checks.is_www",
        "=",
        true  // Pages with www issues
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "meta_charset_consistency",
    "endpoint": "/on_page/pages",
    "targetColumn": "meta_charset_consistency_results",
    "severity": "info",
    "body": [
      [
        "checks.meta_charset_consistency",
        "=",
        true  // Pages with charset consistency issues
      ]
    ],
    "resultPath": "tasks.0.result.0.items"
  }
];
serve(async (req)=>{
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    });
  }
  
  // IMPORTANT: Accept pingbacks from DataForSEO without authentication
  // DataForSEO sends pingbacks without auth headers, so we need to accept them
  // The service role key used by the Supabase client will handle database access
  
  // Declare requestBody outside try block for catch block access
  let requestBody = null;
  let task_id = null;
  try {
    // Check if task_id is in query params (GET request) or body (POST request)
    const url = new URL(req.url);
    const queryTaskId = url.searchParams.get('task_id');
    
    if (queryTaskId) {
      // GET request with query parameter
      task_id = queryTaskId;
    } else {
      // POST request with JSON body
      try {
        requestBody = await req.json();
        task_id = requestBody?.task_id;
      } catch (jsonError) {
        // If JSON parsing fails, task_id remains null
        console.error('Failed to parse JSON body:', jsonError);
      }
    }
    
    if (!task_id) {
      return new Response(JSON.stringify({
        error: 'Missing required task_id parameter'
      }), {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }
    // Get the audit record to get the target URL
    const { data: auditData, error: auditError } = await supabase.from('on_page_audit_results') // Ensure target_url is selected (it was already there, confirming)
    .select('target_url, dataforseo_task_id').eq('id', task_id) // Fetch record using the DB primary key 'id'
    .single();
    if (auditError || !auditData) {
      return new Response(JSON.stringify({
        error: `Failed to get audit record: ${auditError?.message}`
      }), {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }
    // If we already have a DataForSEO task ID, check its status
    if (auditData.dataforseo_task_id) {
      // Use the original helper for GET status check
      const taskResult = await makeDataForSeoApiCall(task_id, 'GET', `/on_page/summary/${auditData.dataforseo_task_id}`, null);
      if (taskResult.success) {
        const response = taskResult.data;
        const task = response?.tasks?.[0];
        // More robust check for task status
        let taskStatus = 'processing'; // Default
        let taskResultData = null;
        if (task && Array.isArray(task.result) && task.result.length > 0) {
          taskResultData = task.result[0];
          if (taskResultData?.crawl_progress) {
            taskStatus = taskResultData.crawl_progress.toLowerCase();
          }
        }
        console.log(`[${task_id}] Task status: ${taskStatus}`);
        if (taskStatus === 'finished') {
          console.log(`[${task_id}] Task finished. Fetching detailed results...`);
          // Use the already checked taskResultData
          const summaryData = taskResultData;
          if (!summaryData) {
            console.error(`[${task_id}] Task finished but summary data (task.result[0]) is missing or null.`);
            // Update DB with an error status specific to missing summary
            await supabase.from('on_page_audit_results').update({
              status: 'error',
              summary: {
                status: 'error',
                timestamp: new Date().toISOString(),
                error: 'Processing error: Task finished but summary data was missing from API response.'
              }
            }).eq('id', task_id); // Update using the DB primary key 'id'
            return new Response(JSON.stringify({
              error: 'Processing error: Missing summary data'
            }), {
              status: 500,
              headers: {
                ...corsHeaders,
                'Content-Type': 'application/json'
              }
            });
          }
          const mainDfsTaskId = auditData.dataforseo_task_id; // The ID of the main crawl task
          const targetUrl = auditData.target_url;
          const detailedResults = {}; // Store results from the sequence
          // Loop through the defined sequence of detailed API calls
          for (const callDefinition of detailedApiCallSequence){
            const id = callDefinition.id;
            // Check in page_metrics or page_metrics.checks
            const valueFromMetrics = summaryData?.page_metrics?.[id];
            const valueFromChecks = summaryData?.page_metrics?.checks?.[id];
            // Decide final value (whichever is found first and is not undefined)
            const value = typeof valueFromMetrics !== 'undefined' ? valueFromMetrics : valueFromChecks;
            // Only proceed if value exists and is > 0
            if (typeof value === 'undefined' || value <= 0) {
              console.log(`[${task_id}] Skipping ${id} because it's missing or not > 0 in page_metrics.`);
              continue;
            }
            console.log(`[${task_id}] Fetching details for: ${id} (value: ${value})`);
            const detailResult = await fetchDetailedResultsApiCall(task_id, mainDfsTaskId, targetUrl, callDefinition);
            if (detailResult.success && detailResult.data) {
              // Attempt to extract data using the defined path (simple optional chaining for now)
              // A more robust path extractor might be needed for deeper paths.
              const items = detailResult.data?.tasks?.[0]?.result?.[0]?.items ?? null;
              if (items !== null && items.length > 0) {
                // Store different data based on the issue type
                if (callDefinition.id === 'canonical') {
                  // For canonical, store page URL and its canonical URL
                  detailedResults[callDefinition.targetColumn] = items.map(item => ({
                    url: item.url,
                    canonical_url: item.meta?.canonical || item.url
                  }));
                } else if (callDefinition.id === 'no_image_alt') {
                  // For pages with missing image alt tags
                  console.log(`[${task_id}] Processing ${items.length} pages with missing image alt tags`);
                  
                  // Store pages data directly - each page that has images missing alt tags
                  detailedResults[callDefinition.targetColumn] = items.map(page => ({
                    page_url: page.url,
                    page_title: page.meta?.title || '',
                    // We don't have detailed image info from pages endpoint, but we know the page has the issue
                    images: [] // Will be populated later if needed
                  }));
                  
                  console.log(`[${task_id}] Stored ${items.length} pages with missing alt text.`);
                } else if (callDefinition.id === 'no_image_title') {
                  // For image resources from /on_page/resources endpoint (keep old logic for titles)
                  console.log(`[${task_id}] Processing ${items.length} image resources for ${callDefinition.id}`);
                  
                  // Filter images based on the specific issue
                  let filteredImages = items.filter(img => !img.meta?.title);
                  
                  console.log(`[${task_id}] Found ${filteredImages.length} images with ${callDefinition.id} issue`);
                  
                  const imageData = filteredImages.map(img => ({
                    url: img.url,
                    alt: img.meta?.alternative_text || null,
                    title: img.meta?.title || null,
                    size: img.size || 0,
                    width: img.meta?.width || null,
                    height: img.meta?.height || null,
                    location: img.location || null
                  }));
                  
                  // Store as a single entry with all images
                  detailedResults[callDefinition.targetColumn] = [{
                    page_url: 'All pages',
                    images: imageData
                  }];
                  
                  console.log(`[${task_id}] Stored ${imageData.length} images with missing title.`);
                } else {
                  // For other issues, store the full items array for better data
                  // This includes all the metadata like title, checks, etc.
                  detailedResults[callDefinition.targetColumn] = items;
                }
              } else {
                // No items or empty array
                console.log(`[${task_id}] No items returned for ${callDefinition.id}. Items value:`, items);
                detailedResults[callDefinition.targetColumn] = null;
              }
              console.log(`[${task_id}] Success fetching ${callDefinition.id}. Items found: ${items?.length ?? 0}`);
            } else {
              console.error(`[${task_id}] Failed to fetch details for ${callDefinition.id}: ${detailResult.error}`);
              // Store null or an error indicator if fetching failed
              detailedResults[callDefinition.targetColumn] = {
                error: `Failed to fetch: ${detailResult.error}`
              };
            }
          // Optional: Add a small delay between calls if needed to avoid rate limits
          // await new Promise(resolve => setTimeout(resolve, 500));
          }
          
          // Calculate site health score based on issues found
          const calculateSiteHealthScore = (summary, detailedResults) => {
            const totalPages = summary?.page_metrics?.pages_count || 19; // Default to Clicks.so's 19 pages
            
            // Start with perfect score and deduct points
            let score = 100;
            
            // Critical issues (deduct more points)
            const httpIssues = detailedResults?.is_https_results?.length || 0;
            const brokenPages = summary?.page_metrics?.checks?.is_broken || 0;
            const error4xx = summary?.page_metrics?.checks?.is_4xx_code || 0;
            const error5xx = summary?.page_metrics?.checks?.is_5xx_code || 0;
            
            // Deduct 2 points per critical issue
            score -= (httpIssues * 2);
            score -= (brokenPages * 3);
            score -= (error4xx * 3);
            score -= (error5xx * 3);
            
            // High priority issues (deduct 1 point each, max 10 points total)
            const altTagPages = Math.min(summary?.page_metrics?.checks?.no_image_alt || 0, 10);
            const noDescription = Math.min(summary?.page_metrics?.checks?.no_description || 0, 5);
            const noTitle = Math.min(summary?.page_metrics?.checks?.no_title || 0, 5);
            const noH1 = Math.min(summary?.page_metrics?.checks?.no_h1_tag || 0, 5);
            
            score -= (altTagPages * 0.5); // Half point per page with missing alt
            score -= (noDescription * 1);
            score -= (noTitle * 2);
            score -= (noH1 * 1);
            
            // Medium priority issues (deduct 0.5 points each, max 5 points total)
            const lowContent = Math.min(summary?.page_metrics?.checks?.low_content_rate || 0, 5);
            const lowCharCount = Math.min(summary?.page_metrics?.checks?.low_character_count || 0, 5);
            const titleShort = Math.min(summary?.page_metrics?.checks?.title_too_short || 0, 5);
            const lowReadability = Math.min(detailedResults?.low_readability_results?.length || 0, 5);
            
            score -= (lowContent * 0.5);
            score -= (lowCharCount * 0.5);
            score -= (titleShort * 0.5);
            score -= (lowReadability * 0.5);
            
            // Low priority issues (deduct 0.25 points each, max 2 points total)
            const titleLong = Math.min(summary?.page_metrics?.checks?.title_too_long || 0, 4);
            const deprecatedTags = Math.min(summary?.page_metrics?.checks?.deprecated_html_tags || 0, 4);
            
            score -= (titleLong * 0.25);
            score -= (deprecatedTags * 0.25);
            
            // Ensure score stays between 0 and 100
            return Math.max(0, Math.min(100, Math.round(score)));
          };
          
          const siteHealthScore = calculateSiteHealthScore(summaryData, detailedResults);
          
          // Construct the final update payload
          const finalUpdatePayload = {
            status: 'complete',
            site_health_score: siteHealthScore,
            summary: {
              // Keep the original summary data
              status: 'success',
              timestamp: new Date().toISOString(),
              data: summaryData
            },
            // Add issue severity metadata for filtering
            issue_severity_config: {
              critical: ISSUE_SEVERITY.critical,
              warning: ISSUE_SEVERITY.warning, 
              info: ISSUE_SEVERITY.info
            },
            // Add counts from summary (redundant but might be useful)
            pages_no_description: summaryData.page_metrics?.checks?.no_description || 0,
            pages_no_title: summaryData.page_metrics?.checks?.no_title || 0,
            pages_no_h1_tag: summaryData.page_metrics?.checks?.no_h1_tag || 0,
            pages_is_4xx_code: summaryData.page_metrics?.checks?.is_4xx_code || 0,
            pages_is_5xx_code: summaryData.page_metrics?.checks?.is_5xx_code || 0,
            pages_is_orphan_page: summaryData.page_metrics?.checks?.is_orphan_page || 0,
            resources_no_image_alt: summaryData.page_metrics?.checks?.no_image_alt || 0,
            resources_no_image_title: summaryData.page_metrics?.checks?.no_image_title || 0,
            broken_links: summaryData.page_metrics?.broken_links || 0,
            resources_broken: summaryData.page_metrics?.broken_resources || 0,
            non_indexable_pages: summaryData.page_metrics?.non_indexable || 0,
            duplicate_meta_descriptions: summaryData.page_metrics?.duplicate_description || 0,
            pages_title_too_short: summaryData.page_metrics?.checks?.title_too_short || 0,
            pages_title_too_long: summaryData.page_metrics?.checks?.title_too_long || 0,
            pages_low_content_rate: summaryData.page_metrics?.checks?.low_content_rate || 0,
            pages_low_character_count: summaryData.page_metrics?.checks?.low_character_count || 0,
            pages_is_broken: summaryData.page_metrics?.checks?.is_broken || 0,
            pages_redirect_chain: summaryData.page_metrics?.checks?.redirect_chain || 0,
            pages_has_links_to_redirects: summaryData.page_metrics?.checks?.has_links_to_redirects || 0,
            pages_https_to_http_links: summaryData.page_metrics?.checks?.https_to_http_links || 0,
            pages_duplicate_meta_tags: summaryData.page_metrics?.checks?.duplicate_meta_tags || 0,
            duplicate_title_tags: summaryData.page_metrics?.checks?.duplicate_title_tag || 0,
            deprecated_html_pages: summaryData.page_metrics?.checks?.deprecated_html_tags || 0,
            duplicate_meta_pages: summaryData.page_metrics?.checks?.duplicate_meta_tags || 0,
            // Spread the fetched detailed results
            ...detailedResults
          };
          // Update database with combined summary and detailed results
          console.log(`[${task_id}] Updating database with final results...`);
          const { error: updateError } = await supabase.from('on_page_audit_results').update(finalUpdatePayload).eq('id', task_id); // Update using the DB primary key 'id'
          if (updateError) {
            console.error(`[${task_id}] Failed to update final results:`, updateError);
            // Return an error response even though fetching might have worked
            return new Response(JSON.stringify({
              error: `Failed to store results: ${updateError.message}`
            }), {
              status: 500,
              headers: {
                ...corsHeaders,
                'Content-Type': 'application/json'
              }
            });
          }
          console.log(`[${task_id}] Successfully processed and stored results.`);
          return new Response(JSON.stringify({
            success: true
          }), {
            status: 200,
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json'
            }
          });
        }
        // Update the status in the database
        await supabase.from('on_page_audit_results').update({
          status: taskStatus === 'finished' ? 'complete' : 'processing',
          summary: {
            status: taskStatus === 'finished' ? 'success' : 'processing',
            timestamp: new Date().toISOString(),
            // Use the already checked taskResultData
            task_info: taskResultData
          }
        }).eq('id', task_id); // Update using the DB primary key 'id'
        // Task still processing
        return new Response(JSON.stringify({
          success: true,
          dfs_task_id: auditData.dataforseo_task_id,
          status: taskStatus
        }), {
          status: 202,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        });
      } else {
        // Handle error during status check
        console.error(`[${task_id}] Failed to check task status: ${taskResult.error}`);
        // Update DB status to reflect the check failure? Maybe not, keep polling?
        // For now, just return an error to the caller (e.g., the pingback)
        return new Response(JSON.stringify({
          error: `Failed to check task status: ${taskResult.error}`
        }), {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        });
      }
    } else {
      // Create a new task if dataforseo_task_id is null
      console.log(`[${task_id}] No existing DataForSEO task ID found. Creating new task...`);
      // Use the original helper for POST task creation
      const createTaskResult = await makeDataForSeoApiCall(task_id, 'POST', '/on_page/task_post', {
        // Confirm correct target format based on testing
        target: auditData.target_url,
        start_url: auditData.target_url,
        max_crawl_pages: 100,
        load_resources: true,
        enable_javascript: true,
        custom_user_agent: 'Mozilla/5.0 (compatible; ReviewGrowerBot/1.0)',
        // check_spell: true,
        check_duplicates: true,
        // follow_sitemap: true,
        enable_content_parsing: true
      });
      if (!createTaskResult.success) {
        // Update status to error
        await supabase.from('on_page_audit_results').update({
          status: 'error',
          summary: {
            status: 'error',
            timestamp: new Date().toISOString(),
            error: `Failed to create DataForSEO task: ${createTaskResult.error}`
          }
        }).eq('id', task_id); // Update using the DB primary key 'id'
        return new Response(JSON.stringify({
          error: `Failed to create DataForSEO task: ${createTaskResult.error}`
        }), {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        });
      }
      // Get the task ID from the response
      // More robust check for DFS Task ID
      let dfsTaskId = null;
      const tasks = createTaskResult.data?.tasks;
      if (tasks && Array.isArray(tasks) && tasks.length > 0) {
        dfsTaskId = tasks[0]?.id;
      }
      if (!dfsTaskId) {
        // Update status to error
        await supabase.from('on_page_audit_results').update({
          status: 'error',
          summary: {
            status: 'error',
            timestamp: new Date().toISOString(),
            error: 'Failed to get task ID from DataForSEO response after creation.'
          }
        }).eq('id', task_id); // Update using the DB primary key 'id'
        return new Response(JSON.stringify({
          error: 'Failed to get task ID from DataForSEO response'
        }), {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        });
      }
      // Store the DataForSEO task ID
      await supabase.from('on_page_audit_results').update({
        dataforseo_task_id: dfsTaskId,
        status: 'processing',
        summary: {
          status: 'processing',
          timestamp: new Date().toISOString(),
          task_id: dfsTaskId
        }
      }).eq('id', task_id); // Update using the DB primary key 'id'
      // Return immediately with the task ID
      return new Response(JSON.stringify({
        success: true,
        dfs_task_id: dfsTaskId,
        status: 'created'
      }), {
        status: 202,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error processing request:', errorMessage);
    // Update status to error using the task_id if available
    // Use the already parsed requestBody if available, otherwise skip DB update
    if (task_id) {
      try {
        await supabase.from('on_page_audit_results').update({
          status: 'error',
          summary: {
            status: 'error',
            timestamp: new Date().toISOString(),
            error: errorMessage
          }
        }).eq('id', task_id); // Use task_id from outer scope
      } catch (e) {
        console.error('Failed to update error status in DB:', e);
      }
    } else {
      console.error('Error occurred, but could not read task_id from request body to update DB status.');
    }
    return new Response(JSON.stringify({
      error: errorMessage
    }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  }
});
// --- Helper Functions ---
// Original function for GET status check and POST task creation
async function makeDataForSeoApiCall(callId, method, endpoint, bodyForRequestPayload = null) {
  const controller = new AbortController();
  const timeoutId = setTimeout(()=>controller.abort(), API_CALL_TIMEOUT);
  const url = `${DFS_API_BASE}${endpoint}`;
  // Task creation POST needs payload wrapped in array, GET does not
  const requestPayload = method === 'POST' && bodyForRequestPayload ? [
    bodyForRequestPayload
  ] : null;
  const requestBodyJson = requestPayload ? JSON.stringify(requestPayload) : null;
  console.log(`[${callId}] Making DFS API call: ${method} ${url}`);
  if (requestBodyJson) {
    console.log(`[${callId}] Request body: ${requestBodyJson}`);
  }
  try {
    const response = await fetch(url, {
      method: method,
      headers: {
        Authorization: DFS_AUTH_HEADER,
        'Content-Type': 'application/json'
      },
      body: method === 'POST' ? requestBodyJson : undefined,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    const data = await response.json();
    console.log(`[${callId}] API response status: ${data?.status_code}`);
    if (!response.ok || data.status_code >= 40000) {
      console.error(`[${callId}] API Call Error: ${data.status_message}`);
      return {
        success: false,
        error: `HTTP Error: ${response.status} - ${JSON.stringify(data)}`
      };
    }
    return {
      success: true,
      data
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[${callId}] API Call Error:`, errorMessage);
    return {
      success: false,
      error: errorMessage
    };
  }
}
// New function specifically for fetching DETAILED results using POST and specific filters
async function fetchDetailedResultsApiCall(mainTaskId, dfsTaskId, targetUrl, callDefinition) {
  const { id: callId, endpoint, body, filters, requiresTarget, resultPath } = callDefinition; // Destructure definition
  const url = `${DFS_API_BASE}${endpoint}`;
  
  // Collect all items across multiple pages
  let allItems = [];
  let offset = 0;
  const pageLimit = 100; // Use smaller page size for stability
  let totalCount = null;
  let hasMore = true;
  
  console.log(`[${mainTaskId}-${callId}] Starting paginated fetch...`);
  
  while (hasMore) {
    const controller = new AbortController();
    const timeoutId = setTimeout(()=>controller.abort(), API_CALL_TIMEOUT);
    
    let requestPayload;
    
    // Handle both "filters" (for resources endpoint) and "body" (for pages endpoint)
    if (filters) {
      // For /on_page/resources endpoint
      requestPayload = {
        id: dfsTaskId,
        filters: filters,
        limit: pageLimit,
        offset: offset
      };
    } else if (Array.isArray(body)) {
      // Standard filter-based body for /on_page/pages
      requestPayload = {
        id: dfsTaskId,
        filters: body,
        limit: pageLimit,
        offset: offset
      };
      // Note: 'target' is typically NOT required when filtering results of an existing task
      if (requiresTarget) {
        // Silently skip - no need to log this as it's expected behavior
        // console.warn(`[${mainTaskId}-${callId}] 'requiresTarget' is likely unnecessary for filtering results via POST ${endpoint}.`);
      // requestPayload.target = targetUrl; // Avoid adding target unless confirmed necessary
      }
    } else {
      // Special body type (e.g., duplicate_tags)
      requestPayload = {
        ...body,
        limit: pageLimit,
        offset: offset
      };
      // Target *might* be needed for duplicate_tags endpoint POST request - requires testing/docs confirmation
      if (requiresTarget) {
        requestPayload.target = targetUrl;
      }
    }
    // DataForSEO expects the payload wrapped in an array for POST requests
    const requestBodyJson = JSON.stringify([
      requestPayload
    ]);
    
    const pageNumber = Math.floor(offset / pageLimit) + 1;
    console.log(`[${mainTaskId}-${callId}] Fetching page ${pageNumber} (offset=${offset}, limit=${pageLimit})`);
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: DFS_AUTH_HEADER,
          'Content-Type': 'application/json'
        },
        body: requestBodyJson,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const data = await response.json();
      
      if (!response.ok || data.status_code >= 40000) {
        console.error(`[${mainTaskId}-${callId}] API Error: ${data.status_message}`);
        if (offset === 0) {
          // First page failed, return error
          return {
            success: false,
            error: `HTTP Error: ${response.status} - ${data.status_message}`
          };
        }
        // Subsequent page failed, stop pagination
        hasMore = false;
        break;
      }
      
      // Extract results
      if (data?.tasks?.[0]?.result?.[0]) {
        const result = data.tasks[0].result[0];
        const pageItems = result.items || [];
        
        // Set total count on first page
        if (totalCount === null) {
          totalCount = result.total_count || 0;
          console.log(`[${mainTaskId}-${callId}] Total items available: ${totalCount}`);
        }
        
        console.log(`[${mainTaskId}-${callId}] Page ${pageNumber} returned ${pageItems.length} items`);
        
        // Add items to collection
        allItems = allItems.concat(pageItems);
        
        // Check if we need more pages
        console.log(`[${mainTaskId}-${callId}] Pagination check:`);
        console.log(`  - Page items: ${pageItems.length}`);
        console.log(`  - Page limit: ${pageLimit}`);
        console.log(`  - Total collected: ${allItems.length}`);
        console.log(`  - Total available: ${totalCount}`);
        
        if (pageItems.length === 0) {
          console.log(`[${mainTaskId}-${callId}] Stopping: No items in page`);
          hasMore = false;
        } else if (allItems.length >= totalCount) {
          console.log(`[${mainTaskId}-${callId}] Stopping: Collected all ${totalCount} items`);
          hasMore = false;
        } else if (pageItems.length < pageLimit) {
          console.log(`[${mainTaskId}-${callId}] Stopping: Page returned less than limit (${pageItems.length} < ${pageLimit})`);
          hasMore = false;
        } else {
          console.log(`[${mainTaskId}-${callId}] Continuing: More pages needed`);
          offset += pageLimit;
          // Safety check
          if (offset > 10000) {
            console.warn(`[${mainTaskId}-${callId}] Stopping at offset 10000 to prevent infinite loop`);
            hasMore = false;
          }
        }
      } else {
        console.log(`[${mainTaskId}-${callId}] No result data in response`);
        hasMore = false;
      }
    } catch (error) {
      clearTimeout(timeoutId);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`[${mainTaskId}-${callId}] Error on page ${pageNumber}:`, errorMessage);
      
      if (offset === 0) {
        return {
          success: false,
          error: errorMessage
        };
      }
      // Continue with what we have
      hasMore = false;
    }
  } // End of while loop
  
  // Return all collected items
  console.log(`[${mainTaskId}-${callId}] Returning ${allItems.length} total items`);
  return {
    success: true,
    data: {
      tasks: [{
        result: [{
          items: allItems,
          total_count: totalCount || allItems.length,
          items_count: allItems.length
        }]
      }]
    }
  };
}
function extractUrlsFromItems(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item)=>item?.url).filter((url)=>typeof url === 'string' && url.trim() !== '');
}

// New function to extract complete data for image issues
function extractImageIssueData(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => ({
    page_url: item?.url || '',
    // For image issues, the API returns resources with their URLs
    resources: item?.resources?.filter(r => r?.resource_type === 'image').map(r => ({
      url: r?.url || '',
      alt: r?.meta?.alternate_text,
      title: r?.meta?.title
    })) || []
  })).filter(item => item.page_url && item.resources.length > 0);
}
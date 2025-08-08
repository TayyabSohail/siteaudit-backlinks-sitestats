// supabase/functions/dataforseo-results-processor/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Define corsHeaders directly instead of importing
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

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
// --- API Call Sequence Definition ---
// Defines the detailed API calls to make when the main task is finished
const detailedApiCallSequence = [
  {
    "id": "title_too_short",
    "endpoint": "/on_page/pages",
    "targetColumn": "title_too_short_results",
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
    "body": [
      [
        "checks.low_content_rate",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "low_character_count",
    "endpoint": "/on_page/pages",
    "targetColumn": "low_character_count_results",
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
    "endpoint": "/on_page/pages",
    "targetColumn": "resources_no_image_title_results",
    "body": [
      [
        "checks.no_image_title",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "deprecated_html_tags",
    "endpoint": "/on_page/pages",
    "targetColumn": "deprecated_html_tags_results",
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
    "id": "canonical",
    "endpoint": "/on_page/pages",
    "targetColumn": "canonical_results",
    "body": [
      [
        "checks.canonical",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
    "resultPath": "tasks.0.result.0.items"
  },
  {
    "id": "high_loading_time",
    "endpoint": "/on_page/pages",
    "targetColumn": "high_loading_time_results",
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
    "body": [
      [
        "checks.has_render_blocking_resources",
        "=",
        true
      ]
    ],
    "requiresTarget": true,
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
  // Declare requestBody outside try block for catch block access
  let requestBody = null;
  let task_id = null;
  try {
    // MINIMAL FIX: First check URL params for task_id
    const url = new URL(req.url);
    task_id = url.searchParams.get('task_id');
    
    // If not in URL, fall back to original body parsing
    if (!task_id) {
      // Parse body once at the beginning
      requestBody = await req.json();
      task_id = requestBody?.task_id; // Extract task_id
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
            console.log(`[${task_id}] Fetching details for: ${id}`);
            const detailResult = await fetchDetailedResultsApiCall(task_id, mainDfsTaskId, targetUrl, callDefinition);
            if (detailResult.success && detailResult.data) {
              // Attempt to extract data using the defined path (simple optional chaining for now)
              // A more robust path extractor might be needed for deeper paths.
              const items = detailResult.data?.tasks?.[0]?.result?.[0]?.items ?? null;
              if (items !== null) {
                detailedResults[callDefinition.targetColumn] = {
                  urls: extractUrlsFromItems(items)
                };
              } else {
                detailedResults[callDefinition.targetColumn] = items;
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
          // Construct the final update payload
          const finalUpdatePayload = {
            status: 'complete',
            summary: {
              // Keep the original summary data
              status: 'success',
              timestamp: new Date().toISOString(),
              data: summaryData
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
  const { id: callId, endpoint, body, requiresTarget, resultPath } = callDefinition; // Destructure definition
  const controller = new AbortController();
  const timeoutId = setTimeout(()=>controller.abort(), API_CALL_TIMEOUT);
  // Construct URL for fetching results for a specific check type from the main task
  const url = `${DFS_API_BASE}${endpoint}`;
  let requestPayload;
  // Construct the POST body for fetching detailed results based on the definition
  if (Array.isArray(body)) {
    // Standard filter-based body
    requestPayload = {
      id: dfsTaskId,
      filters: body,
      limit: 1000
    };
    // Note: 'target' is typically NOT required when filtering results of an existing task
    if (requiresTarget) {
      console.warn(`[${mainTaskId}-${callId}] 'requiresTarget' is likely unnecessary for filtering results via POST ${endpoint}.`);
    // requestPayload.target = targetUrl; // Avoid adding target unless confirmed necessary
    }
  } else {
    // Special body type (e.g., duplicate_tags)
    requestPayload = {
      ...body,
      limit: 1000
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
  console.log(`[${mainTaskId}-${callId}] Making DFS API call: POST ${url}`);
  console.log(`[${mainTaskId}-${callId}] Request body: ${requestBodyJson}`);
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
    console.log(`[${mainTaskId}-${callId}] Detailed Results API response status: ${data?.status_code}`);
    // console.log(`[${mainTaskId}-${callId}] API response data:`, JSON.stringify(data).substring(0, 500) + '...'); // Log truncated data
    if (!response.ok || data.status_code >= 40000) {
      console.error(`[${mainTaskId}-${callId}] Detailed Results API Call Error: ${data.status_message}`);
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
    console.error(`[${mainTaskId}-${callId}] Detailed Results API Call Error:`, errorMessage);
    return {
      success: false,
      error: errorMessage
    };
  }
}
function extractUrlsFromItems(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item)=>item?.url).filter((url)=>typeof url === 'string' && url.trim() !== '');
}
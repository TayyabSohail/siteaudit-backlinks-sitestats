// Enhanced version with proper pagination support
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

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

// Enhanced function with pagination support
async function fetchDetailedResultsWithPagination(mainTaskId, dfsTaskId, targetUrl, callDefinition) {
  const { id: callId, endpoint, body, filters, requiresTarget } = callDefinition;
  const url = `${DFS_API_BASE}${endpoint}`;
  
  // Collect all items across multiple pages
  let allItems = [];
  let offset = 0;
  const pageLimit = 100; // Use smaller page size for stability
  let totalCount = null;
  let hasMore = true;
  let pageNumber = 1;
  
  console.log(`[${mainTaskId}-${callId}] Starting paginated fetch for ${callId}...`);
  
  while (hasMore) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CALL_TIMEOUT);
    
    let requestPayload;
    
    // Build request payload with offset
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
    } else {
      // Special body type (e.g., duplicate_tags)
      requestPayload = {
        ...body,
        limit: pageLimit,
        offset: offset
      };
      if (requiresTarget) {
        requestPayload.target = targetUrl;
      }
    }
    
    // DataForSEO expects the payload wrapped in an array for POST requests
    const requestBodyJson = JSON.stringify([requestPayload]);
    
    console.log(`[${mainTaskId}-${callId}] Fetching page ${pageNumber} (offset=${offset}, limit=${pageLimit})...`);
    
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
        console.error(`[${mainTaskId}-${callId}] API Error on page ${pageNumber}: ${data.status_message}`);
        if (offset === 0) {
          // First request failed, return error
          return {
            success: false,
            error: `HTTP Error: ${response.status} - ${data.status_message}`
          };
        }
        // Subsequent page failed, return what we have so far
        console.log(`[${mainTaskId}-${callId}] Continuing with ${allItems.length} items collected so far`);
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
        if (pageItems.length === 0 || pageItems.length < pageLimit || allItems.length >= totalCount) {
          hasMore = false;
          console.log(`[${mainTaskId}-${callId}] Fetching complete. Total items collected: ${allItems.length} of ${totalCount}`);
        } else {
          offset += pageLimit;
          pageNumber++;
          
          // Safety check to prevent infinite loops
          if (pageNumber > 100) {
            console.warn(`[${mainTaskId}-${callId}] Stopping after 100 pages to prevent infinite loop`);
            hasMore = false;
          }
        }
      } else {
        console.log(`[${mainTaskId}-${callId}] No result data in page ${pageNumber} response`);
        hasMore = false;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`[${mainTaskId}-${callId}] Error fetching page ${pageNumber}:`, errorMessage);
      
      if (offset === 0) {
        return {
          success: false,
          error: errorMessage
        };
      }
      // Continue with what we have
      hasMore = false;
    }
  }
  
  // Return collected items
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

// Export the enhanced function for use in the main handler
export { fetchDetailedResultsWithPagination };

console.log('Paginated edge function initialized');
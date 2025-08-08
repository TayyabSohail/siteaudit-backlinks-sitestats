// Public pingback handler for DataForSEO
// Accepts pingbacks without authentication and forwards to main processor
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

// Environment variables
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[Pingback] Received:', req.method, req.url);

  try {
    // Extract task_id from query params (DataForSEO sends as GET param)
    const url = new URL(req.url);
    const task_id = url.searchParams.get('task_id');
    
    if (!task_id) {
      console.error('[Pingback] Missing task_id parameter');
      return new Response(
        JSON.stringify({ error: 'Missing task_id parameter' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`[Pingback] Forwarding to processor for task_id: ${task_id}`);

    // Forward to the main processor with proper auth
    const processorUrl = `${SUPABASE_URL}/functions/v1/dataforseo-results-processor`;
    
    const processorResponse = await fetch(processorUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ task_id }),
    });

    if (!processorResponse.ok) {
      const error = await processorResponse.text();
      console.error(`[Pingback] Processor error for ${task_id}:`, error);
      // Still return 200 to DataForSEO to avoid retries
      return new Response(
        JSON.stringify({ success: false, error: 'Processing failed' }),
        { 
          status: 200, // Return 200 to prevent DataForSEO retries
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`[Pingback] Successfully forwarded ${task_id}`);
    
    // Return success to DataForSEO
    return new Response(
      JSON.stringify({ success: true, task_id }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('[Pingback] Error:', error);
    // Return 200 to DataForSEO to avoid retries, but log the error
    return new Response(
      JSON.stringify({ success: false, error: 'Internal error' }),
      { 
        status: 200, // Return 200 to prevent DataForSEO retries
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
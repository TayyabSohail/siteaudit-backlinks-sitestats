import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import {
  createClient,
  SupabaseClient,
} from 'https://esm.sh/@supabase/supabase-js@2'; // Import SupabaseClient type

import { corsHeaders } from '../_shared/cors.ts';

// Define the expected structure of the request body
interface RequestPayload {
  endpoint:
    | 'timeseries_summary'
    | 'anchors'
    | 'backlinks'
    | 'domain_pages'
    | 'competitors';
  target: string;
  // Add other potential parameters used by any endpoint
  include_subdomains?: boolean;
  date_from?: string; // Note: Should be fixed for timeseries_summary
  date_to?: string;
  group_range?: string;
  exclude_internal_backlinks?: boolean;
  limit?: number;
  include_indirect_links?: boolean;
  // Allow any other parameters DataForSEO might accept
  [key: string]: any;
}

// Define the structure for logging
interface ApiLog {
  user_id: string;
  endpoint: string;
  target: string;
  request_parameters: object;
  response_status_code?: number;
  response_data?: object;
  error_message?: string | null; // Allow null for DB compatibility
}

// Base URLs for DataForSEO APIs
const DFS_BACKLINKS_API_BASE_URL = 'https://api.dataforseo.com/v3/backlinks';
const DFS_LABS_API_BASE_URL = 'https://api.dataforseo.com/v3';

serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let payload: RequestPayload | undefined = undefined;
  let userId: string | undefined;
  let supabaseUserClient: SupabaseClient | undefined; // Client with user context
  let supabaseAdminClient: SupabaseClient | undefined; // Client with service role
  let errorMessage: string | undefined;

  try {
    // Initialize Supabase client with user context
    supabaseUserClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '', // Use ANON key
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );

    // Get user ID (metadata might not be included here)
    const {
      data: { user },
      error: authError,
    } = await supabaseUserClient.auth.getUser();

    if (authError) {
      console.error('Supabase auth error:', authError);
      throw new Error(`Authentication error: ${authError.message}`);
    }
    if (!user) {
      throw new Error('User not authenticated');
    }
    userId = user.id;

    // --- Get User-Specific DataForSEO Credentials via RPC ---
    // Initialize Admin Client to call the RPC function
    supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', // Use Service Role Key
    );

    // Call the RPC function to get credentials
    const { data: credentialData, error: rpcError } =
      await supabaseAdminClient.rpc(
        'get_user_dataforseo_credentials',
        { p_user_id: userId }, // Pass the user ID parameter
      );

    if (rpcError || !credentialData) {
      console.error(`Error calling RPC for user ${userId}:`, rpcError);
      throw new Error('Could not retrieve user configuration via RPC.');
    }

    // Extract credentials from the RPC response (which should be JSON)
    const userCredentials = credentialData as any; // Cast or define type based on function return
    const dfsUsername = userCredentials?.dataForSeoUsername;
    const dfsPassword = userCredentials?.dataForSeoPassword;

    if (!dfsUsername || !dfsPassword) {
      console.error(
        `Missing DataForSEO credentials in RPC response for user ${userId}. Response: ${JSON.stringify(credentialData)}`,
      );
      throw new Error('DataForSEO credentials not configured for this user.');
    }
    console.log(`[INFO] Using credentials for user: ${dfsUsername}`);

    // Parse request body
    payload = await req.json();
    if (!payload) {
      throw new Error('Invalid request body received.');
    }

    // --- Input Validation ---
    if (!payload.endpoint || !payload.target) {
      throw new Error('Missing required parameters: endpoint and target');
    }
    const validEndpoints = [
      // Backlinks endpoints
      'timeseries_summary',
      'anchors',
      'backlinks',
      'domain_pages',
      'competitors',
      // Site stats endpoints (Labs API)
      'domain_rank_overview',
      'ranked_keywords',
      'competitors_domain',
      'relevant_pages',
      'domain_intersection',
    ];
    if (!validEndpoints.includes(payload.endpoint)) {
      throw new Error(`Invalid endpoint: ${payload.endpoint}`);
    }

    // --- Prepare DataForSEO Request ---
    // Determine the correct API path based on endpoint type
    let apiPath: string;
    const labsEndpoints = [
      'domain_rank_overview',
      'ranked_keywords',
      'competitors_domain',
      'relevant_pages',
      'domain_intersection',
    ];
    
    let dfsUrl: string;
    
    if (labsEndpoints.includes(payload.endpoint)) {
      // Labs API endpoints use dataforseo_labs path structure
      apiPath = `dataforseo_labs/google/${payload.endpoint}/live`;
      dfsUrl = `${DFS_LABS_API_BASE_URL}/${apiPath}`;
    } else {
      // Backlinks API endpoints
      apiPath = `${payload.endpoint}/live`;
      dfsUrl = `${DFS_BACKLINKS_API_BASE_URL}/${apiPath}`;
    }

    const dfsRequestBody: { [key: string]: any } = { ...payload };
    delete dfsRequestBody.endpoint;

    // Add required parameters for Labs API endpoints
    if (labsEndpoints.includes(payload.endpoint)) {
      // Set default language and location if not provided
      if (!dfsRequestBody.language_name && !dfsRequestBody.language_code) {
        dfsRequestBody.language_name = 'English';
      }
      if (!dfsRequestBody.location_code && !dfsRequestBody.location_name) {
        dfsRequestBody.location_code = 2840; // United States
      }
    }

    if (payload.endpoint === 'timeseries_summary') {
      dfsRequestBody.date_from = '2019-02-01';
      if (!dfsRequestBody.date_to) {
        dfsRequestBody.date_to = new Date().toISOString().split('T')[0];
      }
    }

    // --- Make DataForSEO API Call ---
    let dfsResponse;
    let responseData: any = null;
    let responseStatus: number | undefined;

    // Prepare debug info
    const credentialDebugInfo = {
      usernameFound: !!dfsUsername,
      passwordFound: !!dfsPassword,
      partialUsername: dfsUsername
        ? `${dfsUsername.substring(0, 5)}...`
        : 'N/A',
    };

    // Construct and encode user-specific credentials
    const rawCredentials = `${dfsUsername}:${dfsPassword}`;
    let authHeaderValue = 'Error creating header';

    try {
      const encodedCreds = btoa(rawCredentials);
      authHeaderValue = `Basic ${encodedCreds}`;
      console.log(`[DEBUG] Using user credentials for: ${dfsUsername}`);
      console.log(
        `[DEBUG] Generated Auth Header (partial): ${authHeaderValue.substring(0, 15)}...${authHeaderValue.substring(authHeaderValue.length - 15)}`,
      );
    } catch (encodeError) {
      console.error('[DEBUG] Error during btoa encoding:', encodeError);
      authHeaderValue = `Basic encoding_error: ${encodeError instanceof Error ? encodeError.message : 'Unknown'}`;
      throw new Error('Failed to encode credentials');
    }
    console.log(`[DEBUG] Calling URL: ${dfsUrl}`);

    try {
      // Use the constructed options object
      const requestOptions = {
        method: 'POST',
        headers: {
          Authorization: authHeaderValue,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([dfsRequestBody]),
      };
      console.log(
        '[DEBUG] Request Options:',
        JSON.stringify(requestOptions, null, 2),
      ); // Log exact request
      dfsResponse = await fetch(dfsUrl, requestOptions);

      responseStatus = dfsResponse.status;
      // Try reading response body even on error for more details
      try {
        responseData = await dfsResponse.json();
      } catch (parseError) {
        console.error('Failed to parse JSON response body:', parseError);
        try {
          responseData = await dfsResponse.text();
        } catch (textError) {
          responseData = 'Could not read response body.';
        }
      }

      if (!dfsResponse.ok || responseData?.status_code !== 20000) {
        errorMessage =
          responseData?.status_message ||
          (typeof responseData === 'string'
            ? responseData
            : `API Error: ${dfsResponse.statusText}`);
        console.error('DataForSEO API Error:', errorMessage, responseData);
      }
    } catch (fetchError: unknown) {
      const fetchErrorMessage =
        fetchError instanceof Error
          ? fetchError.message
          : String(fetchError) || 'Failed to fetch from DataForSEO';
      console.error('Fetch Error calling DataForSEO:', fetchErrorMessage);
      errorMessage = `Fetch Error: ${fetchErrorMessage}. Credential Debug: ${JSON.stringify(credentialDebugInfo)}`;
    }

    // --- Log API Call ---
    // Ensure admin client is initialized for logging (it should be from RPC call)
    if (!supabaseAdminClient) {
      console.error('Admin client not initialized before logging attempt.');
      // Initialize it here just in case
      supabaseAdminClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );
    }
    try {
      const logEntry: ApiLog = {
        user_id: userId,
        endpoint: payload.endpoint,
        target: payload.target,
        request_parameters: dfsRequestBody,
        response_status_code: responseStatus,
        response_data: responseData,
        error_message: errorMessage ?? null, // Use null coalescing for DB
      };
      // Use the same admin client instance, specify public schema for log table
      const { error: logError } = await supabaseAdminClient
        .from('backlinks_api_log', { schema: 'public' })
        .insert([logEntry]);
      if (logError) {
        console.error('Supabase logging error:', logError);
      }
    } catch (logError) {
      console.error('Error during logging attempt:', logError);
    }

    // --- Handle Final Response ---
    if (errorMessage) {
      return new Response(
        JSON.stringify({
          error: errorMessage,
          details: responseData,
          credentialDebug: credentialDebugInfo,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status:
            responseStatus && responseStatus >= 400 ? responseStatus : 500,
        },
      );
    }

    // --- Return Successful Results ---
    const results = responseData?.tasks?.[0]?.result ?? null;
    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error: unknown) {
    // --- Outer Catch Block ---
    console.error('Edge Function Error:', error);
    const finalErrorMessage =
      error instanceof Error
        ? error.message
        : String(error) || 'Unhandled Edge Function error';

    // Attempt to log the error if possible
    if (userId && !errorMessage) {
      try {
        // Ensure admin client is initialized for logging final error
        if (!supabaseAdminClient) {
          supabaseAdminClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
          );
        }
        const errorLogEntry: Partial<ApiLog> = {
          user_id: userId,
          endpoint: payload?.endpoint || 'unknown',
          target: payload?.target || 'unknown',
          request_parameters: payload || {},
          error_message: finalErrorMessage,
        };
        // Use the same admin client instance, specify public schema for log table
        await supabaseAdminClient
          .from('backlinks_api_log', { schema: 'public' })
          .insert([errorLogEntry]);
      } catch (logErr: unknown) {
        console.error(
          'Failed to log final error:',
          logErr instanceof Error ? logErr.message : String(logErr),
        );
      }
    }

    // Return generic error response
    const finalCredentialDebugInfo = {
      info: 'Error occurred within the Edge Function execution.',
    };
    return new Response(
      JSON.stringify({
        error: finalErrorMessage,
        credentialDebug: finalCredentialDebugInfo,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    );
  }
});

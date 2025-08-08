'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server'; // Correct import
// getUser is not exported directly, we'll fetch user via supabase client

// Define the structure of the history item we want to return
interface HistoryItem {
  domain: string;
  last_searched_at: string; // ISO string format from TIMESTAMPTZ
}

/**
 * Retrieves the unique backlinks search history for the current user
 * from the backlinks_api_log table, ordered by the most recent search.
 * @param limit Max number of history items to return (default: 10)
 * @returns Promise resolving to an array of history items or an error object.
 */
export async function getBacklinksSearchHistory(
  limit: number = 10,
): Promise<{ data?: HistoryItem[]; error?: string }> {
  // Create the server client first
  const supabase = await createSupabaseServerClient();
  // Fetch user data using the client
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    // No user logged in, return empty history or an error based on requirements
    return { data: [] };
    // Alternatively: return { error: 'User not authenticated.' };
  }

  try {
    // Call a PostgreSQL function (RPC) designed to efficiently get the history.
    // This function MUST filter by the provided user ID internally.
    const { data, error: rpcError } = await supabase.rpc(
      'get_user_backlinks_history',
      {
        p_user_id: user.id, // Pass the fetched user's ID to the function
        p_limit: limit,
      },
    );

    // --- IMPORTANT ---
    // The following SQL function needs to be created in your Supabase SQL editor.
    // It handles fetching distinct domains for the specific user and ordering.
    /*
    -- Drop the function if it already exists to avoid errors during recreation
    DROP FUNCTION IF EXISTS get_user_backlinks_history(uuid, integer);

    -- Create the function
    CREATE OR REPLACE FUNCTION get_user_backlinks_history(p_user_id UUID, p_limit INT)
    RETURNS TABLE(domain TEXT, last_searched_at TIMESTAMPTZ) AS $$
    BEGIN
      RETURN QUERY
      WITH LatestUserHistory AS (
        SELECT
          target,
          api_call_timestamp,
          -- Assign a row number for each target, ordered by latest call first
          ROW_NUMBER() OVER(PARTITION BY target ORDER BY api_call_timestamp DESC) as rn
        FROM
          public.backlinks_api_log
        WHERE
          user_id = p_user_id -- *** CRUCIAL: Filter by the specific user ID ***
          AND target IS NOT NULL AND target != '' -- Ensure target is valid
      )
      -- Select the distinct targets, getting the timestamp from the latest entry (rn=1)
      SELECT
        luh.target AS domain,
        luh.api_call_timestamp AS last_searched_at
      FROM
        LatestUserHistory luh
      WHERE
        luh.rn = 1 -- Only take the most recent log entry for each distinct domain
      ORDER BY
        luh.api_call_timestamp DESC -- Order the final list by most recent search
      LIMIT p_limit; -- Apply the limit
    END;
    $$ LANGUAGE plpgsql STABLE; -- Use STABLE as it doesn't modify data

    -- Example of how to call it in SQL editor:
    -- SELECT * FROM get_user_backlinks_history('YOUR_TEST_USER_ID'::uuid, 10);
    */
    // --- END OF SQL FUNCTION DEFINITION ---

    if (rpcError) {
      console.error('Error calling get_user_backlinks_history RPC:', rpcError);
      throw new Error(
        `Failed to fetch backlinks search history: ${rpcError.message}`,
      );
    }

    // Process the data returned from the RPC function
    const historyItems: HistoryItem[] = (data || []).map((item: any) => ({
      domain: item.domain,
      // Ensure the timestamp is returned as a string (Supabase RPC might do this automatically)
      last_searched_at: item.last_searched_at,
    }));

    return { data: historyItems };
  } catch (err) {
    console.error('Unexpected error in getBacklinksSearchHistory:', err);
    return {
      error: err instanceof Error ? err.message : 'An unknown error occurred.',
    };
  }
}
// --- New Actions for Fetching Specific Backlink Data ---

// Helper function to fetch the latest successful log entry for a specific endpoint
async function getLatestBacklinkData<T = any>(
  domain: string,
  endpoint: string,
): Promise<{ data?: T; error?: string; logTimestamp?: string }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'User not authenticated.' };
  }

  try {
    const { data: logData, error: queryError } = await supabase
      .from('backlinks_api_log')
      .select('response_data, api_call_timestamp, error_message')
      .eq('user_id', user.id)
      .eq('target', domain)
      .eq('endpoint', endpoint)
      // Ensure we get a successful response (status_code might be nested)
      // Adjust path based on actual response_data structure if needed
      .eq('response_data->>status_code', '20000') // Check nested status code
      .is('error_message', null) // Ensure no function-level error was logged
      .order('api_call_timestamp', { ascending: false })
      .limit(1)
      .maybeSingle(); // Use maybeSingle to handle null result gracefully

    if (queryError) {
      console.error(
        `Error querying backlinks_api_log for ${endpoint}:`,
        queryError,
      );
      return { error: `Database error fetching ${endpoint} data.` };
    }

    if (!logData) {
      // console.warn(`No successful log entry found for ${endpoint} and domain ${domain}`);
      return {
        error: `No data found for ${endpoint}. Please run analysis first.`,
      };
    }

    // Assert the type of response_data before accessing nested properties
    // A more robust solution would define an interface for the expected structure
    const responsePayload = logData.response_data as any;

    // Extract the actual result array, assuming structure response_data.tasks[0].result
    // Adjust this path if the structure from the edge function is different
    // The actual list of items (anchors, backlinks, etc.) is nested deeper
    const resultData = responsePayload?.tasks?.[0]?.result?.[0]?.items;

    if (!resultData) {
      console.error(
        `Could not extract result from log entry for ${endpoint}:`,
        responsePayload,
      );
      return { error: `Invalid data format found for ${endpoint}.` };
    }

    return {
      data: resultData as T,
      // Convert null timestamp to undefined to match return type
      logTimestamp: logData.api_call_timestamp ?? undefined,
    };
  } catch (err) {
    console.error(
      `Unexpected error in getLatestBacklinkData for ${endpoint}:`,
      err,
    );
    return {
      error:
        err instanceof Error
          ? err.message
          : `An unknown error occurred fetching ${endpoint}.`,
    };
  }
}

// --- Specific Data Fetching Actions ---

export async function getTimeseriesSummaryData(domain: string) {
  // Define expected structure for type safety if possible
  // interface TimeseriesItem { date: string; value: number; /* ... other fields */ }
  // return getLatestBacklinkData<TimeseriesItem[]>(domain, 'timeseries_summary');
  return getLatestBacklinkData(domain, 'timeseries_summary');
}

export async function getAnchorsData(domain: string) {
  // interface AnchorItem { anchor: string; referring_domains: number; /* ... */ }
  // return getLatestBacklinkData<AnchorItem[]>(domain, 'anchors');
  return getLatestBacklinkData(domain, 'anchors');
}

export async function getBacklinksData(domain: string) {
  // interface BacklinkItem { url_from: string; url_to: string; /* ... */ }
  // return getLatestBacklinkData<BacklinkItem[]>(domain, 'backlinks');
  return getLatestBacklinkData(domain, 'backlinks');
}

export async function getDomainPagesData(domain: string) {
  // interface DomainPageItem { page: string; rank: number; /* ... */ }
  // return getLatestBacklinkData<DomainPageItem[]>(domain, 'domain_pages');
  return getLatestBacklinkData(domain, 'domain_pages');
}

export async function getCompetitorsData(domain: string) {
  // interface CompetitorItem { target: string; intersections: number; /* ... */ }
  // return getLatestBacklinkData<CompetitorItem[]>(domain, 'competitors');
  return getLatestBacklinkData(domain, 'competitors');
}

// Action for the overview page, fetching two endpoints
// Action for the overview page, fetching timeseries and top pages data
export async function getBacklinksOverviewData(domain: string): Promise<{
  timeseries?: any; // Keep any for now, or define TimeseriesItem[]
  domainPages?: any; // Keep any for now, or define DomainPageItem[]
  error?: string;
  logTimestamp?: string; // Timestamp of the later log entry
}> {
  // Fetch timeseries and domain_pages data in parallel
  const [timeseriesResult, domainPagesResult] = await Promise.all([
    getTimeseriesSummaryData(domain),
    getDomainPagesData(domain), // Fetch domain_pages instead of anchors
  ]);

  // Combine errors if any
  const errors = [timeseriesResult.error, domainPagesResult.error].filter(
    Boolean,
  );
  if (errors.length > 0) {
    // Return combined error messages
    return { error: errors.join('; ') };
  }

  // Determine the most recent timestamp between the two logs
  const latestTimestamp =
    (timeseriesResult.logTimestamp || '') >
    (domainPagesResult.logTimestamp || '')
      ? timeseriesResult.logTimestamp
      : domainPagesResult.logTimestamp;

  return {
    timeseries: timeseriesResult.data,
    domainPages: domainPagesResult.data, // Return domainPages data
    logTimestamp: latestTimestamp,
  };
}

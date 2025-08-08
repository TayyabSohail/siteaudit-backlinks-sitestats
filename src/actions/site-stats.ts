'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';

// Helper function to fetch the latest data for a specific Labs endpoint
async function getLatestLabsData<T = any>(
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
      .select('response_data, api_call_timestamp, error_message, response_status_code')
      .eq('user_id', user.id)
      .eq('target', domain)
      .eq('endpoint', endpoint)
      .is('error_message', null)
      .order('api_call_timestamp', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (queryError) {
      console.error(
        `Error querying backlinks_api_log for ${endpoint}:`,
        queryError,
      );
      return { error: `Database error fetching ${endpoint} data.` };
    }

    if (!logData) {
      return {
        error: `No data found for ${endpoint}. Please run analysis first.`,
      };
    }

    // Check if we have a valid response
    const responsePayload = logData.response_data as any;
    
    // DataForSEO returns status_code at the root level
    if (responsePayload?.status_code !== 20000) {
      console.error(
        `Invalid response status for ${endpoint}:`,
        responsePayload?.status_code,
        responsePayload?.status_message
      );
      return { error: `API error for ${endpoint}: ${responsePayload?.status_message || 'Unknown error'}` };
    }

    const resultData = responsePayload?.tasks?.[0]?.result?.[0];

    if (!resultData) {
      console.error(
        `Could not extract result from log entry for ${endpoint}:`,
        responsePayload,
      );
      return { error: `Invalid data format found for ${endpoint}.` };
    }

    return {
      data: resultData as T,
      logTimestamp: logData.api_call_timestamp ?? undefined,
    };
  } catch (err) {
    console.error(
      `Unexpected error in getLatestLabsData for ${endpoint}:`,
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

// Specific Data Fetching Actions for Site Stats

export async function getDomainRankOverview(domain: string) {
  return getLatestLabsData(domain, 'domain_rank_overview');
}

export async function getDomainKeywords(domain: string) {
  return getLatestLabsData(domain, 'ranked_keywords');
}

export async function getSerpCompetitors(domain: string) {
  return getLatestLabsData(domain, 'competitors_domain');
}

export async function getDomainPagesLabs(domain: string) {
  return getLatestLabsData(domain, 'relevant_pages');
}

export async function getDomainIntersection(domain1: string, domain2: string) {
  // For domain intersection, we need to handle two targets
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'User not authenticated.' };
  }

  try {
    // Query needs to match both target1 and target2 in request_parameters
    const { data: logData, error: queryError } = await supabase
      .from('backlinks_api_log')
      .select('response_data, api_call_timestamp, error_message, response_status_code')
      .eq('user_id', user.id)
      .eq('endpoint', 'domain_intersection')
      .is('error_message', null)
      .contains('request_parameters', { target1: domain1, target2: domain2 })
      .order('api_call_timestamp', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (queryError || !logData) {
      return { error: 'No domain intersection data found.' };
    }

    const responsePayload = logData.response_data as any;
    
    // Check if we have a valid response
    if (responsePayload?.status_code !== 20000) {
      return { error: `API error: ${responsePayload?.status_message || 'Unknown error'}` };
    }
    
    const resultData = responsePayload?.tasks?.[0]?.result?.[0];

    return {
      data: resultData,
      logTimestamp: logData.api_call_timestamp ?? undefined,
    };
  } catch (err) {
    console.error('Error fetching domain intersection:', err);
    return { error: 'Failed to fetch domain intersection data.' };
  }
}

// Combined action for Site Stats Overview page
export async function getSiteStatsOverview(domain: string): Promise<{
  rankOverview?: any;
  domainKeywords?: any;
  topPages?: any;
  timeseriesData?: any;
  error?: string;
  logTimestamp?: string;
}> {
  // Import the backlinks function at the top of the file
  const { getTimeseriesSummaryData } = await import('./backlinks');
  
  // Fetch multiple endpoints in parallel including backlinks timeseries
  const [rankOverviewResult, domainKeywordsResult, topPagesResult, timeseriesResult] =
    await Promise.all([
      getDomainRankOverview(domain),
      getDomainKeywords(domain),
      getDomainPagesLabs(domain),
      getTimeseriesSummaryData(domain),
    ]);

  // Combine errors if any
  const errors = [
    rankOverviewResult.error,
    domainKeywordsResult.error,
    topPagesResult.error,
    timeseriesResult.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    return { error: errors.join('; ') };
  }

  // Get the most recent timestamp
  const timestamps = [
    rankOverviewResult.logTimestamp,
    domainKeywordsResult.logTimestamp,
    topPagesResult.logTimestamp,
    timeseriesResult.logTimestamp,
  ].filter(Boolean) as string[];

  const latestTimestamp = timestamps.sort().pop();

  return {
    rankOverview: rankOverviewResult.data,
    domainKeywords: domainKeywordsResult.data,
    topPages: topPagesResult.data,
    timeseriesData: timeseriesResult.data,
    logTimestamp: latestTimestamp,
  };
}

// Helper function to trigger site stats data fetching
export async function initiateSiteStatsAnalysis(domain: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'User not authenticated.' };
  }

  const siteStatsEndpoints = [
    'domain_rank_overview',
    'ranked_keywords',
    'competitors_domain',
    'relevant_pages',
  ];

  try {
    const promises = siteStatsEndpoints.map((endpoint) =>
      supabase.functions.invoke('fetch-backlinks-data', {
        body: JSON.stringify({
          endpoint,
          target: domain,
        }),
      }),
    );

    const results = await Promise.allSettled(promises);
    
    const errors = results
      .map((result, index) => {
        if (result.status === 'rejected' || result.value?.error) {
          return `${siteStatsEndpoints[index]} failed`;
        }
        return null;
      })
      .filter(Boolean);

    if (errors.length > 0) {
      return { error: `Some endpoints failed: ${errors.join(', ')}` };
    }

    return { success: true };
  } catch (error) {
    console.error('Error initiating site stats analysis:', error);
    return { error: 'Failed to initiate site stats analysis.' };
  }
}
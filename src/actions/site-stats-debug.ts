'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';

// Debug version that doesn't filter by status_code
export async function getLatestLabsDataDebug(domain: string, endpoint: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'User not authenticated.' };
  }

  try {
    // First, get ALL records for this endpoint without filtering
    const { data: allData, error: queryError } = await supabase
      .from('backlinks_api_log')
      .select('response_data, api_call_timestamp, error_message, response_status_code')
      .eq('user_id', user.id)
      .eq('target', domain)
      .eq('endpoint', endpoint)
      .order('api_call_timestamp', { ascending: false })
      .limit(5);

    if (queryError) {
      return { error: `Database error: ${queryError.message}` };
    }

    // Analyze what we found
    const analysis = allData?.map(record => ({
      timestamp: record.api_call_timestamp,
      hasError: !!record.error_message,
      errorMessage: record.error_message,
      httpStatusCode: record.response_status_code,
      responseData: {
        hasStatusCode: !!(record.response_data as any)?.status_code,
        statusCode: (record.response_data as any)?.status_code,
        statusCodeType: typeof (record.response_data as any)?.status_code,
        hasTasks: !!(record.response_data as any)?.tasks,
        tasksLength: (record.response_data as any)?.tasks?.length,
        firstTaskHasResult: !!(record.response_data as any)?.tasks?.[0]?.result,
        sampleKeys: Object.keys(record.response_data || {}),
      }
    }));

    // Now try the original query to see if it finds anything
    const { data: filteredData } = await supabase
      .from('backlinks_api_log')
      .select('response_data, api_call_timestamp, error_message')
      .eq('user_id', user.id)
      .eq('target', domain)
      .eq('endpoint', endpoint)
      .eq('response_data->>status_code', '20000')
      .is('error_message', null)
      .order('api_call_timestamp', { ascending: false })
      .limit(1)
      .maybeSingle();

    return {
      endpoint,
      domain,
      totalRecords: allData?.length || 0,
      filteredRecord: !!filteredData,
      analysis,
      sampleRecord: allData?.[0],
    };
  } catch (err) {
    return { error: `Unexpected error: ${err}` };
  }
}

export async function debugAllSiteStatsEndpoints(domain: string) {
  const endpoints = [
    'domain_rank_overview',
    'ranked_keywords',
    'competitors_domain',
    'relevant_pages',
  ];

  const results = await Promise.all(
    endpoints.map(endpoint => getLatestLabsDataDebug(domain, endpoint))
  );

  return { domain, results };
}
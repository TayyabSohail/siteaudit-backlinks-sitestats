'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface UnifiedSearchHistory {
  domain: string;
  lastSearched: string;
  hasBacklinksData: boolean;
  hasSiteStatsData: boolean;
  backlinkEndpoints?: string[];
  siteStatsEndpoints?: string[];
}

export async function getUnifiedSearchHistory(limit: number = 10): Promise<{
  data?: UnifiedSearchHistory[];
  error?: string;
}> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'User not authenticated.' };
  }

  try {
    // Get all unique domains searched by the user
    const { data: searchData, error: queryError } = await supabase
      .from('backlinks_api_log')
      .select('target, endpoint, api_call_timestamp')
      .eq('user_id', user.id)
      .order('api_call_timestamp', { ascending: false });

    if (queryError) {
      console.error('Error querying search history:', queryError);
      return { error: 'Failed to fetch search history.' };
    }

    if (!searchData || searchData.length === 0) {
      return { data: [] };
    }

    // Group by domain and collect endpoints
    const domainMap = new Map<string, {
      lastSearched: string;
      endpoints: Set<string>;
    }>();

    searchData.forEach((item) => {
      const domain = item.target;
      const existing = domainMap.get(domain);
      
      if (!item.api_call_timestamp) return; // Skip if no timestamp
      
      if (!existing || new Date(item.api_call_timestamp) > new Date(existing.lastSearched)) {
        if (!existing) {
          domainMap.set(domain, {
            lastSearched: item.api_call_timestamp,
            endpoints: new Set([item.endpoint]),
          });
        } else {
          existing.lastSearched = item.api_call_timestamp;
          existing.endpoints.add(item.endpoint);
        }
      } else if (existing) {
        existing.endpoints.add(item.endpoint);
      }
    });

    // Convert to array and determine which sections have data
    const backlinksEndpoints = [
      'timeseries_summary',
      'anchors',
      'backlinks',
      'domain_pages',
      'competitors',
    ];

    const siteStatsEndpoints = [
      'domain_rank_overview',
      'ranked_keywords',
      'competitors_domain',
      'relevant_pages',
      'domain_intersection',
    ];

    const history: UnifiedSearchHistory[] = Array.from(domainMap.entries())
      .map(([domain, data]) => {
        const endpointsArray = Array.from(data.endpoints);
        const hasBacklinksData = backlinksEndpoints.some(ep => endpointsArray.includes(ep));
        const hasSiteStatsData = siteStatsEndpoints.some(ep => endpointsArray.includes(ep));

        return {
          domain,
          lastSearched: data.lastSearched,
          hasBacklinksData,
          hasSiteStatsData,
          backlinkEndpoints: endpointsArray.filter(ep => backlinksEndpoints.includes(ep)),
          siteStatsEndpoints: endpointsArray.filter(ep => siteStatsEndpoints.includes(ep)),
        };
      })
      .sort((a, b) => new Date(b.lastSearched).getTime() - new Date(a.lastSearched).getTime())
      .slice(0, limit);

    return { data: history };
  } catch (err) {
    console.error('Unexpected error in getUnifiedSearchHistory:', err);
    return {
      error: err instanceof Error ? err.message : 'An unknown error occurred.',
    };
  }
}

export async function updateSearchTimestamp(domain: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: 'User not authenticated.' };
  }

  try {
    // This is just a timestamp update - the actual data is logged by the edge function
    // We could create a separate search_history table if needed
    console.log(`Search timestamp updated for domain: ${domain}`);
    return { success: true };
  } catch (err) {
    console.error('Error updating search timestamp:', err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : 'Failed to update search timestamp.' 
    };
  }
}
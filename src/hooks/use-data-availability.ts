import { useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface DataAvailability {
  hasBacklinksData: boolean;
  hasSiteStatsData: boolean;
  isLoading: boolean;
  lastUpdated?: {
    backlinks?: string;
    siteStats?: string;
  };
}

export function useDataAvailability(domain: string): DataAvailability {
  const [availability, setAvailability] = useState<DataAvailability>({
    hasBacklinksData: false,
    hasSiteStatsData: false,
    isLoading: true,
  });

  useEffect(() => {
    if (!domain) {
      setAvailability({
        hasBacklinksData: false,
        hasSiteStatsData: false,
        isLoading: false,
      });
      return;
    }

    const checkAvailability = async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setAvailability({
            hasBacklinksData: false,
            hasSiteStatsData: false,
            isLoading: false,
          });
          return;
        }

        // Query for available endpoints for this domain
        const { data, error } = await supabase
          .from('backlinks_api_log')
          .select('endpoint, api_call_timestamp')
          .eq('user_id', user.id)
          .eq('target', domain)
          .is('error_message', null);

        if (error || !data) {
          setAvailability({
            hasBacklinksData: false,
            hasSiteStatsData: false,
            isLoading: false,
          });
          return;
        }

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

        const endpoints = data.map(item => item.endpoint);
        const hasBacklinksData = backlinksEndpoints.some(ep => endpoints.includes(ep));
        const hasSiteStatsData = siteStatsEndpoints.some(ep => endpoints.includes(ep));

        // Get last updated timestamps
        let backlinksLastUpdated: string | undefined;
        let siteStatsLastUpdated: string | undefined;

        data.forEach(item => {
          if (backlinksEndpoints.includes(item.endpoint) && item.api_call_timestamp) {
            if (!backlinksLastUpdated || new Date(item.api_call_timestamp) > new Date(backlinksLastUpdated)) {
              backlinksLastUpdated = item.api_call_timestamp;
            }
          }
          if (siteStatsEndpoints.includes(item.endpoint) && item.api_call_timestamp) {
            if (!siteStatsLastUpdated || new Date(item.api_call_timestamp) > new Date(siteStatsLastUpdated)) {
              siteStatsLastUpdated = item.api_call_timestamp;
            }
          }
        });

        setAvailability({
          hasBacklinksData,
          hasSiteStatsData,
          isLoading: false,
          lastUpdated: {
            backlinks: backlinksLastUpdated,
            siteStats: siteStatsLastUpdated,
          },
        });
      } catch (error) {
        console.error('Error checking data availability:', error);
        setAvailability({
          hasBacklinksData: false,
          hasSiteStatsData: false,
          isLoading: false,
        });
      }
    };

    checkAvailability();
  }, [domain]);

  return availability;
}
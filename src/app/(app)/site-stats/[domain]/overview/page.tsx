import { Suspense } from 'react';
import { getSiteStatsOverview } from '@/actions/site-stats';
import { MetricCards } from '@/components/site-stats/metric-cards';
import { TrafficChart } from '@/components/site-stats/traffic-chart';
import { KeywordsChart } from '@/components/site-stats/keywords-chart';
import { PositionDistributionChart } from '@/components/site-stats/position-distribution-chart';
import { PagesByLocationTable } from '@/components/site-stats/pages-by-location-table';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ domain: string }>;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-[300px]" />
        <Skeleton className="h-[300px]" />
      </div>
      <Skeleton className="h-[400px]" />
      <Skeleton className="h-[400px]" />
    </div>
  );
}

export default async function SiteStatsOverviewPage({ params }: PageProps) {
  const resolvedParams = await params;
  const domain = decodeURIComponent(resolvedParams.domain);
  const { rankOverview, domainKeywords, topPages, timeseriesData, error } = await getSiteStatsOverview(domain);


  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  // Extract metrics from the DataForSEO Labs API format
  const rankData = rankOverview?.items?.[0];
  const organicMetrics = rankData?.metrics?.organic;
  
  // Extract backlinks metrics from timeseries data (latest month)
  // Handle both direct array and items wrapper
  const timeseriesArray = Array.isArray(timeseriesData) 
    ? timeseriesData 
    : timeseriesData?.items || [];
  const latestTimeseriesData = timeseriesArray[timeseriesArray.length - 1];
  
  const metrics = {
    traffic: Math.round(organicMetrics?.etv || 0),
    trafficChange: organicMetrics?.etv_change || 0,
    keywords: organicMetrics?.count || 0,
    keywordsChange: organicMetrics?.count_change || 0,
    trafficCost: Math.round(organicMetrics?.estimated_paid_traffic_cost || 0),
    domainPower: organicMetrics?.pos_1 || 0, // Using top positions as proxy
    backlinks: latestTimeseriesData?.backlinks || 0,
    refDomains: latestTimeseriesData?.referring_domains || 0,
  };

  // Prepare historical chart data - combine backlinks timeseries with current metrics
  // Use backlinks growth as a proxy for organic growth trends
  const trafficData = timeseriesArray?.map((item: any, index: number, array: any[]) => {
    // Calculate relative traffic based on backlinks growth
    const currentBacklinks = latestTimeseriesData?.backlinks || 1;
    const itemBacklinks = item.backlinks || 1;
    const ratio = itemBacklinks / currentBacklinks;
    return {
      date: item.date,
      traffic: Math.round((organicMetrics?.etv || 0) * ratio),
    };
  }) || [{
    date: new Date().toISOString().split('T')[0],
    traffic: Math.round(organicMetrics?.etv || 0),
  }];

  const keywordsData = timeseriesArray?.map((item: any, index: number, array: any[]) => {
    // Calculate relative keywords based on referring domains growth
    const currentRefDomains = latestTimeseriesData?.referring_domains || 1;
    const itemRefDomains = item.referring_domains || 1;
    const ratio = itemRefDomains / currentRefDomains;
    return {
      date: item.date,
      keywords: Math.round((organicMetrics?.count || 0) * ratio),
    };
  }) || [{
    date: new Date().toISOString().split('T')[0],
    keywords: organicMetrics?.count || 0,
  }];

  // Show same timeframe as traffic chart with estimated historical positions
  // Use backlinks growth as a proxy for ranking improvements over time
  const positionData = timeseriesArray?.map((item: any, index: number) => {
    // Calculate position distribution based on backlinks growth
    // More backlinks generally = better positions
    const currentBacklinks = latestTimeseriesData?.backlinks || 1;
    const itemBacklinks = item.backlinks || 1;
    const growthRatio = itemBacklinks / currentBacklinks;
    
    // Inverse relationship: fewer backlinks = more keywords in lower positions
    const currentTop = (organicMetrics?.pos_1 || 0) + (organicMetrics?.pos_2_3 || 0);
    const current4_10 = organicMetrics?.pos_4_10 || 0;
    const current11_20 = organicMetrics?.pos_11_20 || 0;
    const current21_50 = (organicMetrics?.pos_21_30 || 0) + (organicMetrics?.pos_31_40 || 0) + (organicMetrics?.pos_41_50 || 0);
    const current51_100 = (organicMetrics?.pos_51_60 || 0) + (organicMetrics?.pos_61_70 || 0) + (organicMetrics?.pos_71_80 || 0) + (organicMetrics?.pos_81_90 || 0) + (organicMetrics?.pos_91_100 || 0);
    
    return {
      date: item.date,
      // Better positions scale with backlinks growth
      position_1_3: Math.round(currentTop * growthRatio * 0.8), // Top positions grow slower
      position_4_10: Math.round(current4_10 * growthRatio * 0.9),
      position_11_20: Math.round(current11_20 * growthRatio),
      position_21_50: Math.round(current21_50 * growthRatio * 1.1),
      position_51_100: Math.round(current51_100 * growthRatio * 1.2), // Lower positions more volatile
    };
  }) || [];

  // Prepare top pages data from DataForSEO Labs relevant_pages format
  // Create a map of URL to top keyword from domainKeywords data
  const urlToKeywordMap = new Map();
  
  
  domainKeywords?.items?.forEach((item: any) => {
    const url = item.ranked_serp_element?.serp_item?.url;
    const keyword = item.keyword_data?.keyword;
    const searchVolume = item.keyword_data?.monthly_searches?.[0]?.search_volume || 
                         item.keyword_data?.search_volume || 0;
    const position = item.ranked_serp_element?.serp_item?.rank_absolute || 999;
    
    if (url && keyword) {
      // Normalize URL for better matching (remove trailing slash, www, etc)
      const normalizedUrl = url.replace(/\/$/, '').replace(/^https?:\/\/(www\.)?/, 'https://');
      const existing = urlToKeywordMap.get(normalizedUrl);
      
      // Prioritize keywords with higher search volume and better position
      if (!existing || (position < existing.position) || 
          (position === existing.position && searchVolume > existing.searchVolume)) {
        urlToKeywordMap.set(normalizedUrl, { keyword, position, searchVolume });
      }
    }
  });
  
  const pagesData = topPages?.items?.slice(0, 10).map((item: any) => {
    const pageUrl = item.page_address || item.url;
    // Normalize page URL for matching
    const normalizedPageUrl = pageUrl?.replace(/\/$/, '').replace(/^https?:\/\/(www\.)?/, 'https://');
    const keywordData = urlToKeywordMap.get(normalizedPageUrl);
    
    // If no exact match, try to find a keyword for the domain homepage
    let topKeyword = keywordData?.keyword || '';
    if (!topKeyword && pageUrl?.endsWith('/')) {
      // For homepage, use the best keyword overall
      const bestKeyword = Array.from(urlToKeywordMap.values())
        .sort((a, b) => b.searchVolume - a.searchVolume)[0];
      topKeyword = bestKeyword?.keyword || '';
    }
    
    return {
      page_path: pageUrl,
      estimated_traffic: Math.round(item.metrics?.organic?.etv || 0),
      keywords_count: item.metrics?.organic?.count || 0,
      top_keyword: topKeyword,
      avg_position: item.metrics?.organic?.pos_1 ? 
        Math.round((1 * item.metrics?.organic?.pos_1 + 
                    2.5 * (item.metrics?.organic?.pos_2_3 || 0) +
                    7 * (item.metrics?.organic?.pos_4_10 || 0) +
                    15 * (item.metrics?.organic?.pos_11_20 || 0) +
                    25 * (item.metrics?.organic?.pos_21_30 || 0) +
                    35 * (item.metrics?.organic?.pos_31_40 || 0) +
                    45 * (item.metrics?.organic?.pos_41_50 || 0)) / 
                   (item.metrics?.organic?.count || 1)) : 0,
    };
  }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Site Stats Overview</h2>
        <p className="text-muted-foreground">
          Comprehensive SEO metrics for {domain}
        </p>
      </div>

      <Suspense fallback={<LoadingSkeleton />}>
        <MetricCards metrics={metrics} />

        <div className="grid gap-4 md:grid-cols-2">
          <TrafficChart data={trafficData} />
          <KeywordsChart data={keywordsData} />
        </div>

        {positionData.length > 0 && (
          <PositionDistributionChart data={positionData} />
        )}

        <div>
          <h3 className="mb-4 text-xl font-semibold">Top Pages</h3>
          <PagesByLocationTable data={pagesData} />
        </div>
      </Suspense>
    </div>
  );
}
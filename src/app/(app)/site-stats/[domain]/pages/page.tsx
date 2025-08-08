import { Suspense } from 'react';
import { getDomainPagesLabs, getDomainKeywords } from '@/actions/site-stats';
import { PagesByLocationTable, PageData } from '@/components/site-stats/pages-by-location-table';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ domain: string }>;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-[250px]" />
      <Skeleton className="h-[600px]" />
    </div>
  );
}

export default async function SiteStatsPagesPage({ params }: PageProps) {
  const resolvedParams = await params;
  const domain = decodeURIComponent(resolvedParams.domain);
  
  // Fetch both pages and keywords data in parallel
  const [pagesResult, keywordsResult] = await Promise.all([
    getDomainPagesLabs(domain),
    getDomainKeywords(domain)
  ]);
  
  const { data, error } = pagesResult;
  const keywordsData = keywordsResult.data;

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  // Create a map of URL to top keyword from keywords data
  const urlToKeywordMap = new Map();
  keywordsData?.items?.forEach((item: any) => {
    const url = item.ranked_serp_element?.serp_item?.url;
    const keyword = item.keyword_data?.keyword;
    const searchVolume = item.keyword_data?.keyword_info?.search_volume || 0;
    const position = item.ranked_serp_element?.serp_item?.rank_absolute || 999;
    
    if (url && keyword) {
      // Normalize URL for better matching
      const normalizedUrl = url.replace(/\/$/, '').replace(/^https?:\/\/(www\.)?/, 'https://');
      const existing = urlToKeywordMap.get(normalizedUrl);
      
      // Prioritize keywords with higher search volume and better position
      if (!existing || (position < existing.position) || 
          (position === existing.position && searchVolume > existing.searchVolume)) {
        urlToKeywordMap.set(normalizedUrl, { keyword, position, searchVolume });
      }
    }
  });

  // Transform the DataForSEO Labs relevant_pages data to match our table format
  const pagesData: PageData[] = data?.items?.map((item: any) => {
    // Extract metrics from the correct nested structure
    const organicMetrics = item.metrics?.organic || {};
    const pageUrl = item.page_address || item.url || '';
    
    // Normalize page URL for matching
    const normalizedPageUrl = pageUrl?.replace(/\/$/, '').replace(/^https?:\/\/(www\.)?/, 'https://');
    const keywordData = urlToKeywordMap.get(normalizedPageUrl);
    
    // Get top keyword for this page
    let topKeyword = keywordData?.keyword || '';
    if (!topKeyword && pageUrl?.endsWith('/')) {
      // For homepage, use the best keyword overall
      const bestKeyword = Array.from(urlToKeywordMap.values())
        .sort((a, b) => b.searchVolume - a.searchVolume)[0];
      topKeyword = bestKeyword?.keyword || '';
    }
    
    // Calculate average position from position distribution
    let avgPosition = 0;
    if (organicMetrics.count > 0) {
      const totalWeightedPositions = 
        (1 * (organicMetrics.pos_1 || 0)) +
        (2.5 * (organicMetrics.pos_2_3 || 0)) +
        (7 * (organicMetrics.pos_4_10 || 0)) +
        (15 * (organicMetrics.pos_11_20 || 0)) +
        (25 * (organicMetrics.pos_21_30 || 0)) +
        (35 * (organicMetrics.pos_31_40 || 0)) +
        (45 * (organicMetrics.pos_41_50 || 0)) +
        (55 * (organicMetrics.pos_51_60 || 0)) +
        (65 * (organicMetrics.pos_61_70 || 0)) +
        (75 * (organicMetrics.pos_71_80 || 0)) +
        (85 * (organicMetrics.pos_81_90 || 0)) +
        (95 * (organicMetrics.pos_91_100 || 0));
      
      const totalKeywords = organicMetrics.count;
      avgPosition = totalWeightedPositions / totalKeywords;
    }
    
    return {
      page_path: pageUrl,
      estimated_traffic: Math.round(organicMetrics.etv || 0),
      keywords_count: organicMetrics.count || 0,
      top_keyword: topKeyword,
      avg_position: avgPosition || 0,
    };
  }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Top Pages</h2>
        <p className="text-muted-foreground">
          Pages on {domain} ranked by estimated traffic
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Traffic estimates are calculated using keyword rankings and search volume data.
        </p>
      </div>

      <Suspense fallback={<LoadingSkeleton />}>
        <PagesByLocationTable data={pagesData} />
      </Suspense>
    </div>
  );
}
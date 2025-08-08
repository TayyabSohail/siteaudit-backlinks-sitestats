import { Suspense } from 'react';
import { getDomainKeywords } from '@/actions/site-stats';
import { KeywordsTable, KeywordData } from '@/components/site-stats/keywords-table';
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

export default async function SiteStatsKeywordsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const domain = decodeURIComponent(resolvedParams.domain);
  const { data, error } = await getDomainKeywords(domain);

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }


  // Debug: Log the actual data structure
  if (data?.items?.[0]) {
    console.log('ACTUAL KEYWORD DATA:', {
      fullItem: JSON.stringify(data.items[0], null, 2),
      keyword_data: data.items[0].keyword_data,
      hasSearchVolume: !!data.items[0].keyword_data?.search_volume,
      hasCPC: !!data.items[0].keyword_data?.cpc,
      allKeys: Object.keys(data.items[0].keyword_data || {})
    });
  }

  // Transform the DataForSEO Labs ranked_keywords data to match our table format
  const keywordsData: KeywordData[] = data?.items?.map((item: any) => {
    // Extract all available data from the response
    const keyword = item.keyword_data?.keyword || '';
    const position = item.ranked_serp_element?.serp_item?.rank_absolute || 0;
    const previousPosition = item.ranked_serp_element?.serp_item?.rank_changes?.previous_rank_absolute;
    
    // Extract search volume and CPC from keyword_info (this is where DataForSEO puts it)
    const searchVolume = item.keyword_data?.keyword_info?.search_volume || 0;
    const cpc = item.keyword_data?.keyword_info?.cpc || 0;
    
    // Calculate traffic based on search volume and position using CTR curve
    let estimatedTraffic = 0;
    if (searchVolume > 0) {
      // Use industry standard CTR curve for organic results
      let ctr = 0;
      if (position === 1) ctr = 0.28;
      else if (position === 2) ctr = 0.15;
      else if (position === 3) ctr = 0.11;
      else if (position <= 5) ctr = 0.08;
      else if (position <= 10) ctr = 0.05;
      else if (position <= 20) ctr = 0.02;
      else if (position <= 30) ctr = 0.01;
      else ctr = 0.005;
      
      estimatedTraffic = Math.round(searchVolume * ctr);
    }
    
    return {
      keyword: keyword,
      traffic: estimatedTraffic,
      position: position,
      change: previousPosition ? (previousPosition - position) : 0,
      search_volume: searchVolume,
      cpc: cpc,
      url: item.ranked_serp_element?.serp_item?.url || '',
    };
  }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Top Keywords</h2>
        <p className="text-muted-foreground">
          Keywords that {domain} is ranking for
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Traffic estimates are calculated using search volume and industry-standard CTR curves.
        </p>
      </div>

      <Suspense fallback={<LoadingSkeleton />}>
        <KeywordsTable data={keywordsData} />
      </Suspense>
    </div>
  );
}
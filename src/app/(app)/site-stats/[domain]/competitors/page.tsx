import { Suspense } from 'react';
import { getSerpCompetitors } from '@/actions/site-stats';
import { CompetitorsTable, CompetitorData } from '@/components/site-stats/competitors-table';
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

export default async function SiteStatsCompetitorsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const domain = decodeURIComponent(resolvedParams.domain);
  const { data, error } = await getSerpCompetitors(domain);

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
    console.log('COMPETITORS DATA STRUCTURE:', {
      fullItem: JSON.stringify(data.items[0], null, 2),
      availableKeys: Object.keys(data.items[0]),
      metricsKeys: data.items[0].metrics ? Object.keys(data.items[0].metrics) : 'no metrics',
      organicKeys: data.items[0].metrics?.organic ? Object.keys(data.items[0].metrics.organic) : 'no organic'
    });
  }

  // Transform the data to match our table format
  // DataForSEO Labs competitors_domain endpoint provides metrics in nested structure
  const competitorsData: CompetitorData[] = data?.items?.map((item: any) => {
    // full_domain_metrics contains total metrics for the competitor domain
    // metrics contains metrics only for intersecting keywords
    const fullDomainOrganic = item.full_domain_metrics?.organic || {};
    const intersectingOrganic = item.metrics?.organic || {};
    
    return {
      domain: item.domain || '',
      kw_intersections: item.intersections || 0,  // Top-level field
      total_keywords: fullDomainOrganic.count || 0,  // Use full domain metrics for total
      traffic: Math.round(fullDomainOrganic.etv || 0),  // Use full domain traffic
      traffic_cost: Math.round(fullDomainOrganic.estimated_paid_traffic_cost || 0),
      keyword_changes: {
        new: fullDomainOrganic.count_new || fullDomainOrganic.is_new || 0,
        up: fullDomainOrganic.count_up || fullDomainOrganic.is_up || 0,
        down: fullDomainOrganic.count_down || fullDomainOrganic.is_down || 0,
        lost: fullDomainOrganic.count_lost || fullDomainOrganic.is_lost || 0,
      },
    };
  }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Competitor Domains</h2>
        <p className="text-muted-foreground">
          Domains competing with {domain} in search results
        </p>
      </div>

      <Suspense fallback={<LoadingSkeleton />}>
        <CompetitorsTable data={competitorsData} />
      </Suspense>
    </div>
  );
}
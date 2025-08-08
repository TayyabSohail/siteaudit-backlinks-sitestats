import { NextResponse } from 'next/server';
import { getDomainRankOverview, getDomainKeywords, getSerpCompetitors, getDomainPagesLabs } from '@/actions/site-stats';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain') || 'reviewgrower.com';
  
  try {
    // Test each endpoint
    const [rankOverview, keywords, competitors, pages] = await Promise.all([
      getDomainRankOverview(domain),
      getDomainKeywords(domain),
      getSerpCompetitors(domain),
      getDomainPagesLabs(domain),
    ]);

    return NextResponse.json({
      domain,
      results: {
        rankOverview: {
          hasData: !!rankOverview.data,
          error: rankOverview.error,
          timestamp: rankOverview.logTimestamp,
          sampleData: rankOverview.data ? {
            rank: rankOverview.data?.rank,
            domainsCount: rankOverview.data?.domains_count,
          } : null,
        },
        keywords: {
          hasData: !!keywords.data,
          error: keywords.error,
          itemCount: keywords.data?.items?.length || 0,
          timestamp: keywords.logTimestamp,
        },
        competitors: {
          hasData: !!competitors.data,
          error: competitors.error,
          itemCount: competitors.data?.items?.length || 0,
          timestamp: competitors.logTimestamp,
        },
        pages: {
          hasData: !!pages.data,
          error: pages.error,
          itemCount: pages.data?.items?.length || 0,
          timestamp: pages.logTimestamp,
        },
      },
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to test site stats',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
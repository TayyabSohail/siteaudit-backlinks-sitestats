import { NextResponse } from 'next/server';
import { debugSiteStatsData } from '@/actions/debug-site-stats';
import { getDomainRankOverview } from '@/actions/site-stats';

export async function GET() {
  try {
    // First check what data exists
    const debugResult = await debugSiteStatsData('ahrefs.com');
    
    // Then try to fetch using the normal function
    const rankResult = await getDomainRankOverview('ahrefs.com');
    
    return NextResponse.json({
      domain: 'ahrefs.com',
      debugResult,
      rankResult,
      analysis: {
        hasAnyData: (debugResult.totalRecords ?? 0) > 0,
        hasSiteStatsData: debugResult.siteStatsStatus?.some(s => s.records > 0),
        siteStatsEndpoints: debugResult.siteStatsStatus,
      }
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to test',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
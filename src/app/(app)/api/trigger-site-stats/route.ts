import { NextResponse } from 'next/server';
import { triggerSiteStatsForDomain } from '@/actions/debug-site-stats';

export async function POST(request: Request) {
  const { domain } = await request.json();
  
  if (!domain) {
    return NextResponse.json({ error: 'Domain is required' }, { status: 400 });
  }
  
  try {
    const result = await triggerSiteStatsForDomain(domain);
    
    return NextResponse.json({
      domain,
      result,
      summary: {
        success: !result.error,
        results: result.results?.map(r => ({
          endpoint: r.endpoint,
          success: r.success,
          error: r.error,
          hasData: r.hasData,
        })),
      }
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to trigger site stats',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain');
  
  if (!domain) {
    return NextResponse.json({ error: 'Domain is required' }, { status: 400 });
  }
  
  try {
    const result = await triggerSiteStatsForDomain(domain);
    
    return NextResponse.json({
      domain,
      result,
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to trigger site stats',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
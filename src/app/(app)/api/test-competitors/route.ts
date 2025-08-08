import { NextResponse } from 'next/server';
import { getSerpCompetitors } from '@/actions/site-stats';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain') || 'highpointeexteriors.com';
  
  try {
    const result = await getSerpCompetitors(domain);
    
    return NextResponse.json({
      domain,
      success: !result.error,
      error: result.error,
      hasData: !!result.data,
      timestamp: result.logTimestamp,
      dataPreview: result.data ? {
        hasItems: !!result.data.items,
        itemCount: result.data.items?.length || 0,
        firstItem: result.data.items?.[0],
      } : null,
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to test competitors',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
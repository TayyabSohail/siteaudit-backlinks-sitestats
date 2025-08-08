import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain') || 'ahrefs.com';
  
  const supabase = await createSupabaseServerClient();
  
  try {
    // Test a site stats endpoint directly
    const { data, error } = await supabase.functions.invoke('fetch-backlinks-data', {
      body: JSON.stringify({
        endpoint: 'domain_rank_overview',
        target: domain,
      }),
    });

    if (error) {
      return NextResponse.json({ 
        success: false,
        error: error.message,
        endpoint: 'domain_rank_overview',
        domain,
      });
    }

    return NextResponse.json({ 
      success: true,
      endpoint: 'domain_rank_overview',
      domain,
      hasData: !!data,
      dataPreview: data ? JSON.stringify(data).substring(0, 200) + '...' : null,
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      endpoint: 'domain_rank_overview',
      domain,
    }, { status: 500 });
  }
}
// supabase/functions/db-inspector/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import {
  createClient,
} from 'https://esm.sh/@supabase/supabase-js@2';

import { corsHeaders } from '../_shared/cors.ts';

// Environment Variables
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing required environment variables');
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action') || 'schema';

    if (action === 'schema') {
      // Get table schema using information_schema
      const { data: columns, error: columnsError } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type, is_nullable, column_default')
        .eq('table_name', 'on_page_audit_results')
        .eq('table_schema', 'public')
        .order('ordinal_position');

      if (columnsError) {
        console.error('Error fetching schema:', columnsError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch schema', details: columnsError }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({ schema: columns }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (action === 'sample') {
      // Get sample data from the table
      const { data: samples, error: samplesError } = await supabase
        .from('on_page_audit_results')
        .select(`
          id,
          status,
          target,
          target_url,
          created_at,
          pages_no_title_results,
          pages_no_description_results,
          pages_no_h1_tag_results,
          pages_is_4xx_code_results,
          pages_is_5xx_code_results,
          broken_links_results,
          pages_is_orphan_page_results,
          non_indexable_pages_results,
          resources_no_image_alt_results,
          resources_no_image_title_results,
          duplicate_meta_descriptions_results
        `)
        .order('created_at', { ascending: false })
        .limit(3);

      if (samplesError) {
        console.error('Error fetching samples:', samplesError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch samples', details: samplesError }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Analyze the structure of JSONB columns
      const analysis: Record<string, any> = {};
      const jsonbColumns = [
        'pages_no_title_results',
        'pages_no_description_results', 
        'pages_no_h1_tag_results',
        'pages_is_4xx_code_results',
        'pages_is_5xx_code_results',
        'broken_links_results',
        'pages_is_orphan_page_results',
        'non_indexable_pages_results',
        'resources_no_image_alt_results',
        'resources_no_image_title_results',
        'duplicate_meta_descriptions_results'
      ];

      jsonbColumns.forEach(column => {
        analysis[column] = {
          has_data: false,
          sample_structure: null,
          data_types_found: new Set()
        };

        samples?.forEach((row: any, idx: number) => {
          const data = row[column];
          if (data !== null && data !== undefined) {
            analysis[column].has_data = true;
            
            if (idx === 0) { // Use first non-null sample for structure
              analysis[column].sample_structure = data;
            }
            
            // Track data types
            if (Array.isArray(data)) {
              analysis[column].data_types_found.add('array');
              if (data.length > 0 && typeof data[0] === 'object') {
                analysis[column].data_types_found.add('array_of_objects');
              }
            } else if (typeof data === 'object') {
              analysis[column].data_types_found.add('object');
            } else {
              analysis[column].data_types_found.add(typeof data);
            }
          }
        });

        // Convert Set to Array for JSON serialization
        analysis[column].data_types_found = Array.from(analysis[column].data_types_found);
      });

      return new Response(
        JSON.stringify({ 
          samples,
          analysis,
          total_samples: samples?.length || 0
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (action === 'count') {
      // Get row counts
      const { count, error: countError } = await supabase
        .from('on_page_audit_results')
        .select('*', { count: 'exact', head: true });

      if (countError) {
        console.error('Error fetching count:', countError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch count', details: countError }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      // Get status breakdown
      const { data: statusBreakdown, error: statusError } = await supabase
        .from('on_page_audit_results')
        .select('status')
        .order('status');

      const statusCounts: Record<string, number> = {};
      statusBreakdown?.forEach((row: any) => {
        statusCounts[row.status] = (statusCounts[row.status] || 0) + 1;
      });

      return new Response(
        JSON.stringify({ 
          total_count: count,
          status_breakdown: statusCounts
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        error: 'Invalid action', 
        available_actions: ['schema', 'sample', 'count'] 
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in db-inspector:', errorMessage);

    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
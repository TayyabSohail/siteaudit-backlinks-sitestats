'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { authActionClient } from '@/lib/server/safe-action';

// --- Zod Schemas for Input Validation ---
const InitiateAuditSchema = z.object({
  target: z.string().min(1, 'Target domain/URL is required.'),
  target_url: z.string().min(1, 'Target URL is required.'), // Added target_url
  crawlLimit: z
    .number()
    .int()
    .positive('Crawl limit must be a positive number.'),
});

const GetAuditResultsSchema = z.object({
  auditTaskId: z.string().uuid('Invalid Audit Task ID.'),
});

// --- Environment Variables (Server-Side) ---
const pingbackUrl = process.env.SUPABASE_AUDIT_PINGBACK_URL;
if (!pingbackUrl) {
  console.error('Missing SUPABASE_AUDIT_PINGBACK_URL in server environment');
}

// --- Action: Initiate Audit ---
export const initiateAudit = authActionClient
  .schema(InitiateAuditSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { target, crawlLimit, target_url } = parsedInput; // Added target_url
    const { authUser, supabase } = ctx;

    if (!authUser) {
      return { error: 'Authentication required.' };
    }
    if (!pingbackUrl) {
      console.error(
        'Missing SUPABASE_AUDIT_PINGBACK_URL in server environment',
      );
      return { error: 'Server configuration error: Missing pingback URL.' };
    }

    const { data: credentialData, error: rpcError } = await supabase.rpc(
      'get_user_dataforseo_credentials',
      { p_user_id: authUser.id },
    );

    if (rpcError || !credentialData) {
      console.error(`Error calling RPC for user ${authUser.id}:`, rpcError);
      return { error: 'Could not retrieve user configuration.' };
    }

    const userCredentials = credentialData as any;
    const dfsUsername = userCredentials?.dataForSeoUsername;
    const dfsPassword = userCredentials?.dataForSeoPassword;

    if (!dfsUsername || !dfsPassword) {
      console.error(`Missing DataForSEO credentials for user ${authUser.id}`);
      return { error: 'DataForSEO credentials not configured for this user.' };
    }

    // First, create the database record to get an ID
    const { data: newTask, error: insertError } = await supabase
      .from('on_page_audit_results')
      .insert({
        user_id: authUser.id,
        dataforseo_task_id: null, // Will be updated after DataForSEO task creation
        target: target,
        target_url: target_url,
        crawl_limit: crawlLimit,
        status: 'pending',
      })
      .select('id')
      .single();

    if (insertError || !newTask) {
      console.error('Error inserting audit task:', insertError);
      return { error: 'Failed to save audit task.' };
    }

    // Now create the DataForSEO task with the actual database ID
    const dataforseoApiUrl = 'https://api.dataforseo.com/v3/on_page/task_post';
    const dataforseoAuth =
      'Basic ' +
      Buffer.from(`${dfsUsername}:${dfsPassword}`).toString('base64');

    // Use the actual database record ID in the pingback URL
    const payload = [
      {
        target: target,
        max_crawl_pages: crawlLimit,
        load_resources: true,
        enable_javascript: false,
        pingback_url: `${pingbackUrl}?task_id=${newTask.id}`, // Use actual DB ID with correct param name
      },
    ];

    try {
      const response = await fetch(dataforseoApiUrl, {
        method: 'POST',
        headers: {
          Authorization: dataforseoAuth,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || result.status_code !== 20000) {
        console.error('DataForSEO API Error:', result);
        // Delete the database record if DataForSEO task creation fails
        await supabase
          .from('on_page_audit_results')
          .delete()
          .eq('id', newTask.id);
        return {
          error: `DataForSEO API Error: ${result.status_code} - ${result.status_message}`,
        };
      }

      const dataforseoTaskId = result?.tasks?.[0]?.id;
      if (!dataforseoTaskId) {
        console.error(
          'Could not extract task_id from DataForSEO response:',
          result,
        );
        // Delete the database record if we can't get the task ID
        await supabase
          .from('on_page_audit_results')
          .delete()
          .eq('id', newTask.id);
        return { error: 'Failed to get Task ID from DataForSEO.' };
      }

      // Update the database record with the DataForSEO task ID
      const { error: updateError } = await supabase
        .from('on_page_audit_results')
        .update({
          dataforseo_task_id: dataforseoTaskId,
          status: 'processing',
        })
        .eq('id', newTask.id);

      if (updateError) {
        console.error('Error updating audit task with DataForSEO ID:', updateError);
        return { error: 'Failed to update audit task with DataForSEO ID.' };
      }

      revalidatePath('/site-audit');
      return {
        success: true,
        auditTaskId: newTask.id,
        dataforseoTaskId: dataforseoTaskId,
      };
    } catch (error) {
      console.error('Error initiating audit:', error);
      return { error: 'An unexpected error occurred.' };
    }
  });

// --- Action: List Recent Audits ---
export const listRecentAudits = authActionClient
  .schema(z.object({}))
  .action(async ({ ctx }) => {
    const { authUser, supabase } = ctx;

    if (!authUser) {
      return { error: 'Authentication required.' };
    }

    try {
      const { data, error } = await supabase
        .from('on_page_audit_results')
        .select('id, target, status, created_at, dataforseo_task_id')
        .eq('user_id', authUser.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('Error fetching recent audits:', error);
        return { error: 'Failed to fetch recent audits.' };
      }

      return { audits: data };
    } catch (error) {
      console.error('Error listing audits:', error);
      return { error: 'An unexpected error occurred.' };
    }
  });

// --- Action: Get Audit Results ---
export const getAuditResults = authActionClient
  .schema(GetAuditResultsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { auditTaskId } = parsedInput;
    const { authUser, supabase } = ctx;

    if (!authUser) {
      return { error: 'Authentication required.' };
    }

    try {
      const { data: auditResultData, error: fetchError } = await supabase
        .from('on_page_audit_results')
        .select('*')
        .eq('id', auditTaskId)
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (fetchError) {
        console.error(
          `Error fetching audit result for task ID ${auditTaskId}:`,
          fetchError,
        );
        return { error: 'Failed to fetch audit result.' };
      }

      if (!auditResultData) {
        console.log(`Audit task ${auditTaskId} not found or access denied.`);
        return { error: 'Audit task not found or access denied.' };
      }

      const currentStatus = auditResultData.status;
      const target = auditResultData.target;

      if (
        currentStatus === 'complete' ||
        currentStatus === 'partially_complete' ||
        currentStatus === 'failed'
      ) {
        console.log(
          `Returning results for task ${auditTaskId} with status ${currentStatus}`,
        );
        console.log('Audit Result Data:', auditResultData); // Debug log to inspect data
        return {
          status: currentStatus,
          target: target,
          results: auditResultData,
        };
      } else {
        console.log(
          `Task ${auditTaskId} status is ${currentStatus}, returning status only.`,
        );
        return {
          status: currentStatus,
          target: target,
          results: null,
        };
      }
    } catch (error) {
      console.error(
        `Unexpected error getting audit results for task ${auditTaskId}:`,
        error,
      );
      return { error: 'An unexpected error occurred while fetching results.' };
    }
  });
// Removed invalid CDATA end tag

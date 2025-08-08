'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import Link from 'next/link';
import React, { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { initiateAudit, listRecentAudits } from '@/actions/site-audit'; // Import actions

import Loader from '@/components/common/loader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Schema for the form
const FormSchema = z.object({
  target: z.string().min(1, 'Target is required.'),
  // Use string for input, refine to number for action
  crawlLimit: z.coerce
    .number({ invalid_type_error: 'Must be a number' })
    .int()
    .positive('Must be positive')
    .min(1, 'Minimum limit is 1')
    .max(10000, 'Maximum limit is 10,000'), // Example max limit
});

// Define the type based on the select query in listRecentAudits action
type RecentAudit = {
  id: string;
  target: string;
  status: string | null; // Updated type to allow null
  created_at: string;
  data_for_seo_task_id: string | null; // Fixed column name
};

export default function SiteAuditPage() {
  const [isPending, startTransition] = useTransition();
  const [recentAudits, setRecentAudits] = useState<RecentAudit[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      target: '',
      crawlLimit: 100, // Default crawl limit
    },
  });

  // Function to fetch recent audits
  const fetchAudits = async () => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const result = await listRecentAudits({});
      // Standard pattern: check for data (success) first, then errors
      if (result && result.data) {
        // Add check for result itself
        // Assuming result.data.audits matches RecentAudit[] now
        setRecentAudits(result.data.audits ?? []);
      } else if (result && result.serverError) {
        // Add check for result itself
        setListError(result.serverError);
        toast.error(`Failed to load recent audits: ${result.serverError}`);
      } else {
        // Handle case where neither data nor serverError exists
        setListError('Unknown error occurred');
        toast.error('Failed to load recent audits.');
        console.warn('Unexpected result from listRecentAudits:', result);
      }
    } catch (error) {
      console.error('Error calling listRecentAudits:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred';
      setListError(errorMessage);
      toast.error(`Failed to load recent audits: ${errorMessage}`);
    } finally {
      setIsLoadingList(false);
    }
  };

  // Fetch recent audits on mount and set up polling
  useEffect(() => {
    const fetchAudits = async () => {
      setIsLoadingList(true);
      setListError(null);
      try {
        const result = await listRecentAudits({});
        // Standard pattern: check for data (success) first, then errors
        if (result && result.data) {
          // Add check for result itself
          // Assuming result.data.audits matches RecentAudit[] now
          const audits = result.data.audits ?? [];
          setRecentAudits(audits);
          
          // Check if any audits are still processing
          const hasProcessingAudits = audits.some(
            audit => audit.status === 'pending' || 
                    audit.status === 'processing' || 
                    audit.status === 'queued'
          );
          setIsPolling(hasProcessingAudits);
        } else if (result && result.serverError) {
          // Add check for result itself
          setListError(result.serverError);
          toast.error(`Failed to load recent audits: ${result.serverError}`);
        } else {
          // Handle case where neither data nor serverError exists
          setListError('Unknown error occurred');
          toast.error('Failed to load recent audits.');
          console.warn('Unexpected result from listRecentAudits:', result);
        }
      } catch (error) {
        console.error('Error calling listRecentAudits:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred';
        setListError(errorMessage);
        toast.error(`Failed to load recent audits: ${errorMessage}`);
      } finally {
        setIsLoadingList(false);
      }
    };
    fetchAudits();
  }, []); // Empty dependency array ensures this runs only once on mount

  // Polling effect for status updates
  useEffect(() => {
    if (!isPolling) return;

    const pollInterval = setInterval(async () => {
      try {
        const result = await listRecentAudits({});
        if (result && result.data) {
          const audits = result.data.audits ?? [];
          setRecentAudits(audits);
          
          // Check if we should continue polling
          const hasProcessingAudits = audits.some(
            audit => audit.status === 'pending' || 
                    audit.status === 'processing' || 
                    audit.status === 'queued'
          );
          
          if (!hasProcessingAudits) {
            setIsPolling(false);
            toast.success('All audits have completed!');
          }
        }
      } catch (error) {
        console.error('Error polling audit status:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(pollInterval);
  }, [isPolling]);

  function onSubmit(data: z.infer<typeof FormSchema>) {
    startTransition(async () => {
      toast.info(`Starting audit for ${data.target}...`);
      try {
        const result = await initiateAudit({
          target: data.target,
          target_url: data.target, // Add target_url here
          crawlLimit: data.crawlLimit,
        });

        // Standard pattern: check for data (success), then validation, then server error
        if (result && result.data?.success) {
          // Add check for result itself
          toast.success(
            // Assuming result.data.dataforseoTaskId is correct here from initiateAudit response
            `Audit started successfully for ${data.target} (Task ID: ${result.data.dataforseoTaskId})`,
          );
          form.reset();
          // Optimistic update
          const newAuditEntry: RecentAudit = {
            id: result.data.auditTaskId || 'temp-id-' + Date.now(),
            target: data.target,
            status: 'pending', // Status is known here
            created_at: new Date().toISOString(),
            // Fixed column name
            data_for_seo_task_id: result.data.dataforseoTaskId || null,
          };
          setRecentAudits((prev) => [newAuditEntry, ...prev]);
        } else if (result && result.data?.error) {
          // Check for error returned from the action
          toast.error(`Audit failed: ${result.data.error}`);
          console.error('Action returned error:', result.data.error);
        } else if (result && result.validationErrors) {
          // Add check for result itself
          console.error('Validation Errors:', result.validationErrors);
          // Safely access first field error
          // Type assertion needed for fieldErrors access
          const fieldErrors =
            (result.validationErrors.fieldErrors as Partial<
              Record<keyof z.infer<typeof FormSchema>, string[]>
            >) ?? {};
          const firstFieldErrorKey = Object.keys(fieldErrors)[0] as
            | keyof typeof fieldErrors
            | undefined;
          const firstFieldError = firstFieldErrorKey
            ? fieldErrors[firstFieldErrorKey]?.[0]
            : undefined;
          const formError = result.validationErrors.formErrors[0];
          toast.error(
            `Input Error: ${firstFieldError || formError || 'Please check your input.'}`,
          );
        } else if (result && result.serverError) {
          // Add check for result itself
          toast.error(`Audit failed: ${result.serverError}`);
        } else {
          // Handle unexpected case (e.g., data exists but success is false, or result is undefined)
          toast.error('Audit initiation failed for an unknown reason.');
          console.warn('Unexpected result from initiateAudit:', result);
        }
      } catch (error) {
        console.error('Error calling initiateAudit:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred';
        toast.error(`Audit failed: ${errorMessage}`);
      }
    });
  }

  const getStatusBadgeVariant = (
    status: string | null, // Accept null
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
      case 'complete':
        return 'default'; // Green (default)
      case 'processing':
        return 'secondary'; // Gray
      case 'pending':
        return 'outline'; // Outline/Subtle
      case 'error':
        return 'destructive'; // Red
      default: // Includes null or any other unexpected status
        return 'secondary';
    }
  };

  return (
    <div className='container mx-auto space-y-8 py-8'>
      <h1 className='text-3xl font-bold'>Site Audit</h1>

      <Card>
        <CardHeader>
          <CardTitle>Start New Audit</CardTitle>
          <CardDescription>
            Enter a domain or URL and the maximum number of pages to crawl.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
              <FormField
                control={form.control}
                name='target'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Domain/URL</FormLabel>
                    <FormControl>
                      <Input placeholder='example.com' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='crawlLimit'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Pages to Crawl</FormLabel>
                    <FormControl>
                      <Input type='number' placeholder='100' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type='submit' disabled={isPending}>
                {isPending ? 'Starting Audit...' : 'Start Audit'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between'>
          <CardTitle>Recent Audits</CardTitle>
          <Button
            variant='outline'
            size='sm'
            onClick={fetchAudits}
            disabled={isLoadingList}
          >
            {/* TODO: Add Refresh Icon */}
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {isLoadingList ? (
            <div className='flex justify-center'>
              <Loader />
            </div>
          ) : listError ? (
            <p className='text-red-600'>Error loading audits: {listError}</p>
          ) : recentAudits.length === 0 ? (
            <p className='text-muted-foreground'>No recent audits found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Target</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentAudits.map((audit) => (
                  <TableRow key={audit.id}>
                    <TableCell className='font-medium'>
                      {audit.target}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(audit.status)}>
                        {audit.status ?? 'unknown'} {/* Handle null display */}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(audit.created_at), 'PPpp')}
                    </TableCell>
                    <TableCell>
                      {audit.status === 'complete' ? (
                        <Button variant='link' size='sm' asChild>
                          <Link href={`/site-audit/${audit.id}/summary`}>
                            View Results
                          </Link>
                        </Button>
                      ) : (
                        <span className='text-xs text-muted-foreground'>-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
// Removed invalid CDATA end tag

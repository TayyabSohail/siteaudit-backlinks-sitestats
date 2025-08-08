'use client';

import { Terminal } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { FormEvent, useEffect,useState } from 'react';
import { toast } from 'sonner'; // Import toast for notifications

import { getBacklinksSearchHistory } from '@/actions/backlinks';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

import { supabase } from '@/lib/supabase/client'; // Import Supabase client
import { initiateSiteStatsAnalysis } from '@/actions/site-stats'; // Import site stats action
// Define type for history items returned by the action
interface HistoryItem {
  domain: string;
  last_searched_at: string;
}

export default function BacklinksLandingContent() {
  const [domain, setDomain] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const router = useRouter();

  // State for search history
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Fetch history on component mount
  useEffect(() => {
    const fetchHistory = async () => {
      setHistoryLoading(true);
      setHistoryError(null);
      const result = await getBacklinksSearchHistory(10); // Fetch top 10
      if (result.error) {
        setHistoryError(result.error);
        setHistory([]);
      } else {
        setHistory(result.data || []);
      }
      setHistoryLoading(false);
    };

    fetchHistory();
  }, []); // Empty dependency array means run once on mount

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!domain) return;

    setIsSubmitting(true);
    
    // Sanitize domain - remove protocol and trailing slashes
    const sanitizedDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '') // Remove http:// or https://
      .replace(/^www\./, '') // Remove www.
      .replace(/\/$/, ''); // Remove trailing slash
      
    const encodedDomain = encodeURIComponent(sanitizedDomain);

    const endpointsToFetch: Array<
      | 'timeseries_summary'
      | 'anchors'
      | 'backlinks'
      | 'domain_pages'
      | 'competitors'
    > = [
      'timeseries_summary',
      'anchors',
      'backlinks',
      'domain_pages',
      'competitors',
    ];

    try {
      // Define the function call promises
      const promises = endpointsToFetch.map((endpoint) => {
        let limit: number | undefined = undefined;
        if (endpoint === 'backlinks') {
          limit = 500;
        } else if (endpoint === 'domain_pages') {
          limit = 200;
        }
        // Add other endpoint-specific default params here if needed

        return supabase.functions.invoke('fetch-backlinks-data', {
          body: JSON.stringify({
            endpoint: endpoint,
            target: sanitizedDomain,
            limit: limit, // Apply specific limits
          }),
        });
      });

      // Navigate immediately
      router.push(`/backlinks/${encodedDomain}/overview`);

      // Also initiate site stats analysis in the background
      initiateSiteStatsAnalysis(sanitizedDomain).then(result => {
        if (result.error) {
          console.error('Error initiating site stats:', result.error);
        }
      });

      // Process invocation results in the background for notifications
      // Use an async IIFE (Immediately Invoked Function Expression) to handle async/await within .then
      Promise.allSettled(promises).then(async (results) => {
        let invocationError = false;
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            console.error(
              `Error invoking function for endpoint ${endpointsToFetch[index]}:`,
              result.reason,
            );
            invocationError = true;
          } else if (result.value.error) {
            // Handle errors returned by the invoke call itself (e.g., auth issues)
            console.error(
              `Supabase invoke error for endpoint ${endpointsToFetch[index]}:`,
              result.value.error,
            );
            invocationError = true;
          }
        });

        if (invocationError) {
          toast.error(
            'Error initiating one or more backlink data fetches. Check console for details.',
          );
        } else {
          toast.success(
            'Backlink analysis initiated for all endpoints. Data will populate shortly.',
          );
        }
        // Optionally reset submitting state here after notifications are processed
        // setIsSubmitting(false);
      });
    } catch (error) {
      console.error('Error in handleSubmit during promise creation:', error);
      toast.error(
        'An unexpected error occurred while setting up the analysis.',
      );
      setIsSubmitting(false); // Reset submitting state on setup error
    }
    // Note: isSubmitting remains true during navigation and background processing
    // unless an immediate error occurs in the try block.
  };
  const renderHistory = () => {
    if (historyLoading) {
      return (
        <div className='space-y-2'>
          <Skeleton className='h-8 w-full' />
          <Skeleton className='h-8 w-full' />
          <Skeleton className='h-8 w-2/3' />
        </div>
      );
    }

    if (historyError) {
      return (
        <Alert variant='destructive'>
          <Terminal className='size-4' />
          <AlertTitle>Error Loading History</AlertTitle>
          <AlertDescription>{historyError}</AlertDescription>
        </Alert>
      );
    }

    if (history.length === 0) {
      return (
        <p className='text-sm text-muted-foreground'>
          No recent searches found.
        </p>
      );
    }

    return (
      <ul className='space-y-1'>
        {history.map((item) => (
          <li key={item.domain}>
            <Link
              href={`/backlinks/${encodeURIComponent(item.domain)}/overview`}
              className='text-sm text-blue-600 hover:underline dark:text-blue-400'
            >
              {item.domain}
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className='container mx-auto max-w-2xl p-6'>
      <h1 className='mb-6 text-center text-3xl font-bold'>Backlink Analysis</h1>

      <form
        onSubmit={handleSubmit}
        className='mb-8 flex items-center space-x-2'
      >
        <Input
          type='text'
          placeholder='Enter domain (e.g., example.com)'
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          required
          className='flex-grow'
          disabled={isSubmitting}
        />
        <Button type='submit' disabled={isSubmitting || !domain}>
          {isSubmitting ? 'Loading...' : 'Analyze'}
        </Button>
      </form>

      {/* History Section */}
      <div className='rounded-lg border bg-card p-4 text-card-foreground shadow-sm'>
        <h2 className='mb-4 text-xl font-semibold'>Search History</h2>
        {renderHistory()}
      </div>
    </div>
  );
}

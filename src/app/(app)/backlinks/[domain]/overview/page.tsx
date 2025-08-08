'use client'; // Keep client for useParams and useEffect fetching

import { Terminal } from 'lucide-react'; // Import Icon
import { useParams } from 'next/navigation';
import React, { useEffect,useState } from 'react';

import { getBacklinksOverviewData } from '@/actions/backlinks'; // Import the server action

import OverviewDisplay from '@/components/backlinks/overview-display';
import Favicon from '@/components/common/favicon'; // Import Favicon
import Loader from '@/components/common/loader'; // Import Loader
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'; // Import Alert components
export default function BacklinksOverviewPage() {
  const params = useParams<{ domain: string }>();
  const [decodedDomain, setDecodedDomain] = useState<string>('');
  // Update state to hold timeseries and domainPages
  const [overviewData, setOverviewData] = useState<{
    timeseries?: any;
    domainPages?: any; // Changed from anchors
  } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  // Effect to safely decode the domain from URL params
  useEffect(() => {
    if (params?.domain) {
      try {
        setDecodedDomain(decodeURIComponent(params.domain));
      } catch (e) {
        console.error('Error decoding domain parameter:', e);
        setDecodedDomain(params.domain); // Fallback if decoding fails
      }
    } else {
      setDecodedDomain('');
    }
  }, [params?.domain]);

  // Effect to fetch overview data when decodedDomain is available
  useEffect(() => {
    if (!decodedDomain) {
      setIsLoading(false);
      setOverviewData(null);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setOverviewData(null);

      const result = await getBacklinksOverviewData(decodedDomain);

      if (!isMounted) return;

      if (result.error) {
        setError(result.error);
        setOverviewData(null);
      } else {
        // Update state setting to use domainPages
        setOverviewData({
          timeseries: result.timeseries,
          domainPages: result.domainPages, // Changed from anchors
        });
        setError(null);
      }
      setIsLoading(false);
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [decodedDomain]);

  return (
    <div>

      {isLoading && (
        <div className='flex justify-center py-10'>
          <Loader />
        </div>
      )}

      {error && !isLoading && (
        <Alert variant='destructive' className='mb-4'>
          <Terminal className='size-4' />
          <AlertTitle>Error Fetching Overview Data</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!isLoading && !error && overviewData && (
        // Pass fetched data, loading state, and error state to the display component
        <OverviewDisplay
          decodedDomain={decodedDomain}
          data={overviewData} // Pass the fetched data object
          isLoading={isLoading} // Pass the loading state
          error={error} // Pass the error state
        />
      )}

      {!isLoading && !error && !overviewData && (
        <p className='text-muted-foreground'>
          No overview data available. It might still be processing.
        </p>
      )}
    </div>
  );
}

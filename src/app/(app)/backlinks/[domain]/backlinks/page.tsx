'use client'; // Need client component for hooks

import { useParams } from 'next/navigation';
import React, { useEffect,useState } from 'react';

import { getBacklinksData } from '@/actions/backlinks'; // Import the server action

import BacklinksTable from '@/components/backlinks/backlinks-table'; // Import the new table component
import Favicon from '@/components/common/favicon'; // Import Favicon
// TODO: Fetch data for individual backlinks and implement table/filters
export default function BacklinksDetailsPage() {
  const params = useParams<{ domain: string }>();
  const [decodedDomain, setDecodedDomain] = useState<string>('');
  const [backlinksData, setBacklinksData] = useState<any[] | null>(null); // Use specific type if known
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Effect to safely decode the domain from URL params
  useEffect(() => {
    if (params?.domain) {
      try {
        setDecodedDomain(decodeURIComponent(params.domain));
      } catch (e) {
        console.error('Error decoding domain parameter:', e);
        setDecodedDomain(params.domain); // Fallback
      }
    } else {
      setDecodedDomain('');
    }
  }, [params?.domain]);

  // Effect to fetch data when decodedDomain is available
  useEffect(() => {
    if (!decodedDomain) {
      setIsLoading(false);
      setBacklinksData(null);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setBacklinksData(null);

      const result = await getBacklinksData(decodedDomain);

      if (!isMounted) return;

      if (result.error) {
        setError(result.error);
        setBacklinksData(null);
      } else {
        // Assuming result.data is the array of backlinks
        setBacklinksData(Array.isArray(result.data) ? result.data : null);
        setError(null);
        if (!Array.isArray(result.data)) {
          console.warn('Received non-array data for backlinks:', result.data);
          // Optionally set an error if array is expected
          // setError('Invalid data format received for backlinks.');
        }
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

      {/* Pass data, loading, and error states to the table component */}
      <BacklinksTable
        data={backlinksData}
        isLoading={isLoading}
        error={error}
        pageName='Backlinks' // Add pageName prop
        domain={decodedDomain} // Pass decodedDomain as domain prop
      />
    </div>
  );
}

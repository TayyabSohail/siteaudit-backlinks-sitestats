'use client'; // Need client component for hooks

import { useParams } from 'next/navigation';
import React, { useEffect,useState } from 'react';

import { getDomainPagesData } from '@/actions/backlinks'; // Import the server action

import TopPagesTable from '@/components/backlinks/top-pages-table'; // Import the new table component
import Favicon from '@/components/common/favicon'; // Import Favicon
// TODO: Fetch data for top pages and implement table/filters
export default function BacklinksTopPagesPage() {
  const params = useParams<{ domain: string }>();
  const [decodedDomain, setDecodedDomain] = useState<string>('');
  const [topPagesData, setTopPagesData] = useState<any[] | null>(null); // Use specific type if known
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
      setTopPagesData(null);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setTopPagesData(null);

      const result = await getDomainPagesData(decodedDomain); // Use server action

      if (!isMounted) return;

      if (result.error) {
        setError(result.error);
        setTopPagesData(null);
      } else {
        // Assuming result.data is the array of domain pages
        setTopPagesData(Array.isArray(result.data) ? result.data : null);
        setError(null);
        if (!Array.isArray(result.data)) {
          console.warn('Received non-array data for top pages:', result.data);
          // Optionally set an error if array is expected
          // setError('Invalid data format received for top pages.');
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

      {/* Render TopPagesTable, passing down the state */}
      <TopPagesTable
        data={topPagesData}
        isLoading={isLoading}
        error={error}
        pageName='Top-Pages' // Add pageName prop
        domain={decodedDomain} // Pass decodedDomain as domain prop
      />
    </div>
  );
}

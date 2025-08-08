'use client'; // Need client component for hooks

import { useParams } from 'next/navigation';
import React, { useEffect,useState } from 'react';

import { getCompetitorsData } from '@/actions/backlinks'; // Import the server action

import CompetitorsList from '@/components/backlinks/competitors-list'; // Import the new list component
import Favicon from '@/components/common/favicon'; // Import Favicon
// TODO: Fetch data for competitors and implement table/filters
export default function BacklinksCompetitorsPage() {
  const params = useParams<{ domain: string }>();
  const [decodedDomain, setDecodedDomain] = useState<string>('');
  const [competitorsData, setCompetitorsData] = useState<any[] | null>(null); // Use specific type if known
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
      setCompetitorsData(null);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setCompetitorsData(null);

      const result = await getCompetitorsData(decodedDomain); // Use server action

      if (!isMounted) return;

      if (result.error) {
        setError(result.error);
        setCompetitorsData(null);
      } else {
        // Assuming result.data is the array of competitors
        setCompetitorsData(Array.isArray(result.data) ? result.data : null);
        setError(null);
        if (!Array.isArray(result.data)) {
          console.warn('Received non-array data for competitors:', result.data);
          // Optionally set an error if array is expected
          // setError('Invalid data format received for competitors.');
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

      {/* Render CompetitorsList, passing down the state */}
      <CompetitorsList
        data={competitorsData}
        isLoading={isLoading}
        error={error}
        pageName='Competitors' // Add pageName prop
        domain={decodedDomain} // Pass decodedDomain as domain prop
      />
    </div>
  );
}

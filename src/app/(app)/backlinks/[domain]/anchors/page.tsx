'use client'; // Need client component for hooks

import { useParams } from 'next/navigation';
import React, { useEffect,useState } from 'react';

import { getAnchorsData } from '@/actions/backlinks'; // Import the server action

import AnchorsTable from '@/components/backlinks/anchors-table'; // Import the new table component
import Favicon from '@/components/common/favicon'; // Import Favicon
// Define expected data structure (adjust based on actual API response)
// Use the type defined in the table component or define a shared one
// For now, assume the action returns an array of 'any' or a specific type if defined
// interface AnchorData { ... } // Defined in AnchorsTable

export default function BacklinksAnchorsPage() {
  const params = useParams<{ domain: string }>();
  const [decodedDomain, setDecodedDomain] = useState<string>('');
  const [anchorsData, setAnchorsData] = useState<any[] | null>(null); // Use specific type if known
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
      setAnchorsData(null);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setAnchorsData(null);

      const result = await getAnchorsData(decodedDomain); // Use server action

      if (!isMounted) return;

      if (result.error) {
        setError(result.error);
        setAnchorsData(null);
      } else {
        // Assuming result.data is the array of anchors
        setAnchorsData(Array.isArray(result.data) ? result.data : null);
        setError(null);
        if (!Array.isArray(result.data)) {
          console.warn('Received non-array data for anchors:', result.data);
          // Optionally set an error if array is expected
          // setError('Invalid data format received for anchors.');
        }
      }
      setIsLoading(false);
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [decodedDomain]); // Re-run when domain changes

  return (
    <div>

      {/* Render AnchorsTable, passing down the state */}
      <AnchorsTable
        data={anchorsData}
        isLoading={isLoading}
        error={error}
        pageName='Anchors' // Add pageName prop
        domain={decodedDomain} // Pass decodedDomain as domain prop
      />
    </div>
  );
}

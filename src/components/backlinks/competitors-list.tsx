'use client';

import React from 'react';

import { DataTable } from '@/components/common/data-table'; // Import the generic DataTable

import { competitorsColumns } from './competitors-columns'; // Import the column definitions

// Define the expected structure for a single competitor item
// Based on Clicks.so screenshot and potential DataForSEO fields
interface CompetitorItem {
  target?: string; // The competitor domain
  rank?: number;
  intersections?: number; // Number of common referring domains
  // Add other fields if available and needed
}

interface CompetitorsListProps {
  data: CompetitorItem[] | null;
  isLoading: boolean;
  error: string | null;
  pageName: string; // Added prop
  domain: string; // Added prop
}

export default function CompetitorsList({
  data,
  isLoading,
  error,
  pageName, // Destructure new props
  domain, // Destructure new props
}: CompetitorsListProps) {
  // Data fetching and state management (isLoading, error, data) are handled by the parent page component

  if (isLoading) {
    return <p>Loading competitors data...</p>; // Keep simple loader
  }

  if (error) {
    return <p className='text-red-600'>Error loading competitors: {error}</p>;
  }

  if (!data) {
    return (
      <p className='text-muted-foreground'>No competitors data available.</p>
    );
  }

  // Render the generic DataTable component
  return (
    <DataTable
      columns={competitorsColumns}
      data={data}
      pageName={pageName}
      domain={domain}
    />
  );
}

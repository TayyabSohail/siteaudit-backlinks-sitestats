'use client';

import React from 'react';

import { DataTable } from '@/components/common/data-table'; // Import the generic DataTable

import { anchorsColumns } from './anchors-columns'; // Import the column definitions

// Define the expected structure for a single anchor item
// Based on Clicks.so screenshot and potential DataForSEO fields
interface AnchorItem {
  anchor?: string;
  referring_domains?: number;
  backlinks?: number;
  referring_main_domains_nofollow?: number; // Assuming No Follow % relates to this
  // Need clarification on how "Top Level Domains %" is calculated or if data is available
  first_seen?: string;
  // Add other fields if available and needed
}

interface AnchorsTableProps {
  data: AnchorItem[] | null;
  isLoading: boolean;
  error: string | null;
  pageName: string; // Added prop
  domain: string; // Added prop
}

export default function AnchorsTable({
  data,
  isLoading,
  error,
  pageName, // Destructure new props
  domain, // Destructure new props
}: AnchorsTableProps) {
  // Data fetching and state management (isLoading, error, data) are handled by the parent page component

  if (isLoading) {
    return <p>Loading anchors data...</p>; // Keep simple loader
  }

  if (error) {
    return <p className='text-red-600'>Error loading anchors: {error}</p>;
  }

  if (!data) {
    return <p className='text-muted-foreground'>No anchors data available.</p>;
  }

  // Render the generic DataTable component
  return (
    <DataTable
      columns={anchorsColumns}
      data={data}
      pageName={pageName}
      domain={domain}
    />
  );
}

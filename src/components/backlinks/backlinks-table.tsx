'use client';

import React from 'react';

import { DataTable } from '@/components/common/data-table'; // Import the generic DataTable

import { backlinksColumns } from './backlinks-columns'; // Import the column definitions

// Define the expected structure for a single backlink item
// Based on Clicks.so screenshot and potential DataForSEO fields
interface BacklinkItem {
  domain_from?: string;
  url_from?: string;
  page_from_rank?: number; // Assuming DP maps to this
  rank?: number; // Assuming UP maps to this
  backlink_spam_score?: number; // Assuming SS maps to this
  url_to?: string;
  anchor?: string;
  links_count?: number; // Assuming # of Backlinks maps to this
  dofollow?: boolean;
  first_seen?: string;
  last_seen?: string; // Assuming Last maps to this
  // Add other fields if available and needed
}

interface BacklinksTableProps {
  data: BacklinkItem[] | null;
  isLoading: boolean;
  error: string | null;
  pageName: string; // Added prop
  domain: string; // Added prop
}

export default function BacklinksTable({
  data,
  isLoading,
  error,
  pageName, // Destructure new props
  domain, // Destructure new props
}: BacklinksTableProps) {
  // Data fetching and state management (isLoading, error, data) are handled by the parent page component

  if (isLoading) {
    // Optional: Show a loader overlay or skeleton specific to the table area
    return <p>Loading backlinks data...</p>; // Keep simple loader for now
  }

  if (error) {
    return <p className='text-red-600'>Error loading backlinks: {error}</p>;
  }

  if (!data) {
    // Handle null data case explicitly if needed, though DataTable might handle empty array
    return (
      <p className='text-muted-foreground'>No backlinks data available.</p>
    );
  }

  // Render the generic DataTable component
  return (
    <DataTable
      columns={backlinksColumns}
      data={data}
      pageName={pageName}
      domain={domain}
    />
  );
}

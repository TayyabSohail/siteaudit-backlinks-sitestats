'use client';

import React from 'react';

import { DataTable } from '@/components/common/data-table'; // Import the generic DataTable

import { topPagesColumns } from './top-pages-columns'; // Import the column definitions

// Define the expected structure for a single domain page item
// Based on Clicks.so screenshot and potential DataForSEO fields
interface DomainPageItem {
  page?: string;
  meta?: {
    title?: string;
    // Add other meta fields if needed
  };
  page_summary?: {
    referring_domains?: number;
    backlinks?: number;
    rank?: number; // Assuming RD maps to this? Or maybe referring_domains? Clarify needed.
    page_from_rank?: number; // Assuming UP maps to this? Clarify needed.
    referring_internal_links?: number; // Assuming Int. maps to this?
    referring_external_links?: number; // Assuming Ext. maps to this?
    first_seen?: string;
    // Add other summary fields if needed
  };
  // Add other top-level fields like words_count if available
  words_count?: number;
}

interface TopPagesTableProps {
  data: DomainPageItem[] | null;
  isLoading: boolean;
  error: string | null;
  pageName: string; // Added prop
  domain: string; // Added prop
}

export default function TopPagesTable({
  data,
  isLoading,
  error,
  pageName, // Destructure new props
  domain, // Destructure new props
}: TopPagesTableProps) {
  // Data fetching and state management (isLoading, error, data) are handled by the parent page component

  if (isLoading) {
    return <p>Loading top pages data...</p>; // Keep simple loader
  }

  if (error) {
    return <p className='text-red-600'>Error loading top pages: {error}</p>;
  }

  if (!data) {
    return (
      <p className='text-muted-foreground'>No top pages data available.</p>
    );
  }

  // Render the generic DataTable component
  return (
    <DataTable
      columns={topPagesColumns}
      data={data}
      pageName={pageName}
      domain={domain}
    />
  );
}

'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
// Based on DataForSEO OnPage Redirect Chains endpoint structure
interface RedirectChainItem {
  urls?: string[]; // Array of URLs in the chain
  is_redirect_loop?: boolean;
  // Add other relevant fields
}

// --- Type Declarations for TanStack Table Extensions ---
declare module '@tanstack/react-table' {
  interface FilterFns {
    fuzzyText: FilterFn<unknown>;
    // Add other custom filters if needed
  }
  interface ColumnMeta<TData extends unknown, TValue> {
    filterVariant?: 'text' | 'range'; // Only text/range needed for now
  }
}

// --- Filter Function Definitions ---
const fuzzyTextFilterFn: FilterFn<any> = (
  row: Row<any>,
  columnId: string,
  value: string,
  addMeta: (meta: any) => void,
) => {
  // Handle array case for filtering
  const rowValue = row.getValue(columnId);
  const valueToFilter = Array.isArray(rowValue)
    ? rowValue.join(' ')
    : String(rowValue);
  const itemRank = rankItem(valueToFilter, value);
  addMeta({ itemRank });
  return itemRank.passed;
};

// --- Helper Functions ---
const renderLink = (url?: string, text?: string, title?: string) => {
  if (!url) return text || '-';
  const displayText = text || url;
  return (
    <a
      href={url}
      target='_blank'
      rel='noopener noreferrer'
      className='truncate text-blue-600 hover:underline'
      title={title || url}
    >
      {displayText}
    </a>
  );
};

// --- Column Definitions ---
export const siteAuditRedirectChainsColumns: ColumnDef<RedirectChainItem>[] = [
  {
    accessorKey: 'urls',
    header: 'Redirect Chain',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText', // Filter based on concatenated URLs
    cell: ({ row }) => (
      <div className='flex flex-col space-y-1 text-xs'>
        {row.original.urls?.map((url, index) => (
          <div key={index} className='flex items-center'>
            <span className='mr-2 text-muted-foreground'>{index + 1}.</span>
            {renderLink(url, url)}
          </div>
        )) ?? '-'}
      </div>
    ),
    enableSorting: false, // Sorting on array might not be meaningful
  },
  {
    accessorKey: 'is_redirect_loop',
    header: 'Loop?',
    // Could add select filter later
    cell: ({ row }) =>
      row.original.is_redirect_loop ? (
        <Badge variant='destructive'>Yes</Badge>
      ) : (
        <Badge variant='secondary'>No</Badge>
      ),
    enableSorting: true,
    enableColumnFilter: false,
  },
  // Add more columns as needed
];

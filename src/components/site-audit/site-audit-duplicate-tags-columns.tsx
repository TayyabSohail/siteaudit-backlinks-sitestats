'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
// Based on DataForSEO OnPage Duplicate Tags endpoint structure
interface DuplicateTagItem {
  tag?: string; // e.g., "title", "description"
  pages?: string[]; // Array of URLs with the duplicate tag
  // Add other relevant fields
}

// --- Type Declarations for TanStack Table Extensions ---
declare module '@tanstack/react-table' {
  interface FilterFns {
    fuzzyText: FilterFn<unknown>;
    // Add other custom filters if needed
  }
  interface ColumnMeta<TData extends unknown, TValue> {
    filterVariant?: 'text' | 'range'; // Match global declaration
  }
}

// --- Filter Function Definitions ---
const fuzzyTextFilterFn: FilterFn<any> = (
  row: Row<any>,
  columnId: string,
  value: string,
  addMeta: (meta: any) => void,
) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta({ itemRank });
  return itemRank.passed;
};

// --- Column Definitions ---
export const siteAuditDuplicateTagsColumns: ColumnDef<DuplicateTagItem>[] = [
  {
    accessorKey: 'tag',
    header: 'Duplicate Tag Content',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ row }) => (
      <span
        className='block max-w-xs truncate'
        title={row.original.tag ?? undefined}
      >
        {row.original.tag || '-'}
      </span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: 'pages',
    header: '# Pages Affected',
    // No text filter needed, maybe range filter later if desired
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.pages?.length?.toLocaleString() ?? '0'}
      </div>
    ),
    enableSorting: true,
    enableColumnFilter: false, // Disable filter input for count for now
  },
  // Optional: Add a column to show some affected URLs (might need custom cell)
  // {
  //   id: 'affected_urls_preview',
  //   header: 'Affected URLs (Preview)',
  //   cell: ({ row }) => (
  //     <ul className="list-disc list-inside text-xs">
  //       {row.original.pages?.slice(0, 3).map(url => <li key={url} className="truncate">{url}</li>)}
  //       {row.original.pages && row.original.pages.length > 3 && <li>...</li>}
  //     </ul>
  //   ),
  //   enableSorting: false,
  //   enableColumnFilter: false,
  // }
];

'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import Favicon from '@/components/common/favicon';

// Define the expected structure for a single backlink item
// Should match the interface in backlinks-table.tsx or the actual data structure
interface BacklinkItem {
  domain_from?: string;
  url_from?: string;
  page_from_rank?: number; // DP
  rank?: number; // UP
  backlink_spam_score?: number; // SS
  url_to?: string;
  anchor?: string;
  links_count?: number; // # Backlinks
  dofollow?: boolean;
  first_seen?: string;
  last_seen?: string;
}

// Extend FilterFns interface to include our custom filters
declare module '@tanstack/react-table' {
   
  interface FilterFns {
    fuzzyText: FilterFn<unknown>;
    inNumberRange: FilterFn<unknown>;
  }
  // Extend ColumnMeta if not already done globally (e.g., in data-table.tsx)
   
  interface ColumnMeta<TData extends unknown, TValue> {
    filterVariant?: 'text' | 'range';
  }
}

// Define filter functions locally if not defined globally
// (Assuming they might not be accessible from data-table.tsx depending on setup)

// Custom filter function for number range
const inNumberRangeFilterFn: FilterFn<any> = (
  row: Row<any>,
  columnId: string,
  value: [number | undefined, number | undefined],
  addMeta: (meta: any) => void,
) => {
  const [min, max] = value;
  const rowValue = row.getValue(columnId) as number | null | undefined;

  if (rowValue === null || rowValue === undefined) {
    return false;
  }
  const numericRowValue = Number(rowValue);
  const isMinOk = min === undefined || isNaN(min) || numericRowValue >= min;
  const isMaxOk = max === undefined || isNaN(max) || numericRowValue <= max;
  return isMinOk && isMaxOk;
};

// Fuzzy text filter using match-sorter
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

// Helper function for rendering links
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

export const backlinksColumns: ColumnDef<BacklinkItem>[] = [
  // Column: Domain URL From (Text Filter)
  {
    accessorKey: 'url_from', // Use url_from for potential filtering/sorting
    header: 'Domain / URL From',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText', // Use fuzzy text filter
    cell: ({ row }) => {
      const url_from = row.original.url_from;
      const domain_from =
        row.original.domain_from ||
        (url_from ? new URL(url_from).hostname : '');
      return (
        <div className='flex items-center space-x-2'>
          <Favicon
            src={`https://www.google.com/s2/favicons?domain=${domain_from}&sz=16`}
            title={domain_from}
            className='size-4 flex-shrink-0'
          />
          {renderLink(url_from, domain_from)}
        </div>
      );
    },
    enableSorting: true,
  },
  // Column: DP (Domain Power) (Number Range Filter)
  {
    accessorKey: 'page_from_rank',
    header: 'DP',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>{row.original.page_from_rank ?? '-'}</div>
    ),
    enableSorting: true,
  },
  // Column: UP (URL Power) (Number Range Filter)
  {
    accessorKey: 'rank',
    header: 'UP',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>{row.original.rank ?? '-'}</div>
    ),
    enableSorting: true,
  },
  // Column: SS (Spam Score) (Number Range Filter)
  {
    accessorKey: 'backlink_spam_score',
    header: 'SS',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.backlink_spam_score ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Column: Anchor (Text Filter)
  {
    accessorKey: 'anchor',
    header: 'Anchor',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => (
      <span title={row.original.anchor}>
        {row.original.anchor || '(empty)'}
      </span>
    ),
    enableSorting: true,
  },
  // Column: URL To (Text Filter)
  {
    accessorKey: 'url_to',
    header: 'URL To',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => renderLink(row.original.url_to, row.original.url_to),
    enableSorting: true,
  },
  // Column: # Backlinks (Number Range Filter)
  {
    accessorKey: 'links_count',
    header: '# Backlinks',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>{row.original.links_count ?? '-'}</div>
    ),
    enableSorting: true,
  },
  // Column: Dofollow (Consider a Select/Checkbox filter later if needed)
  {
    accessorKey: 'dofollow',
    header: 'Dofollow',
    // filterFn: 'equals', // Basic equality filter
    cell: ({ row }) => (
      <div className='text-center'>
        {row.original.dofollow ? (
          <span className='text-green-600'>&#10004;</span> // Checkmark
        ) : (
          <span className='text-red-600'>&#10008;</span> // X mark
        )}
      </div>
    ),
    enableSorting: true,
    enableColumnFilter: false, // Disable filter input for boolean for now
  },
  // Column: First Seen (Date - Text filter for now, could add date range later)
  {
    accessorKey: 'first_seen',
    header: 'First Seen',
    meta: {
      filterVariant: 'text', // Simple text filter on the formatted date string
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => row.original.first_seen?.split(' ')[0] ?? '-', // Display only date part
    enableSorting: true,
  },
  // Column: Last Seen (Date - Text filter for now, could add date range later)
  {
    accessorKey: 'last_seen',
    header: 'Last Seen',
    meta: {
      filterVariant: 'text', // Simple text filter on the formatted date string
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => row.original.last_seen?.split(' ')[0] ?? '-', // Display only date part
    enableSorting: true,
  },
];

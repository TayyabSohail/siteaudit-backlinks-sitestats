'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import Favicon from '@/components/common/favicon';

// Define the expected structure for a single top page item
// Based on Clicks.so screenshot and potential DataForSEO fields
interface TopPageItem {
  page?: string;
  meta?: {
    title?: string;
  };
  page_summary?: {
    referring_domains?: number;
    backlinks?: number;
    first_seen?: string; // Assuming this might be under page_summary
    last_seen?: string; // Assuming this might be under page_summary
  };
  // Add other fields if available and needed
}

// Extend FilterFns interface
declare module '@tanstack/react-table' {
   
  interface FilterFns {
    fuzzyText: FilterFn<unknown>;
    inNumberRange: FilterFn<unknown>;
  }
   
  interface ColumnMeta<TData extends unknown, TValue> {
    filterVariant?: 'text' | 'range';
  }
}

// Define filter functions locally
const inNumberRangeFilterFn: FilterFn<any> = (
  row: Row<any>,
  columnId: string,
  value: [number | undefined, number | undefined],
  addMeta: (meta: any) => void,
) => {
  const [min, max] = value;
  const rowValue = row.getValue(columnId) as number | null | undefined;
  if (rowValue === null || rowValue === undefined) return false;
  const numericRowValue = Number(rowValue);
  const isMinOk = min === undefined || isNaN(min) || numericRowValue >= min;
  const isMaxOk = max === undefined || isNaN(max) || numericRowValue <= max;
  return isMinOk && isMaxOk;
};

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

export const topPagesColumns: ColumnDef<TopPageItem>[] = [
  // Column: Page & Title (Text Filter)
  {
    // Combine page and title for filtering
    id: 'page_title',
    accessorFn: (row) => `${row.page || ''} ${row.meta?.title || ''}`,
    header: 'Page & Title',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => {
      const page = row.original.page;
      const title = row.original.meta?.title;
      const hostname = page ? new URL(page).hostname : '';
      return (
        <div className='flex items-center space-x-2'>
          <Favicon
            src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=16`}
            title={hostname}
            className='size-4 flex-shrink-0'
          />
          <div className='flex flex-col'>
            {renderLink(page, page, page)}
            <span
              className='truncate text-xs text-muted-foreground'
              title={title ?? undefined}
            >
              {title || '(No title)'}
            </span>
          </div>
        </div>
      );
    },
    enableSorting: true, // Sorting might be less meaningful on combined field
  },
  // Column: Referring Domains (Number Range Filter)
  {
    accessorKey: 'page_summary.referring_domains', // Access nested property
    header: 'Referring Domains',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.page_summary?.referring_domains?.toLocaleString() ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Column: Backlinks (Number Range Filter)
  {
    accessorKey: 'page_summary.backlinks', // Access nested property
    header: 'Backlinks',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.page_summary?.backlinks?.toLocaleString() ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Column: First Seen (Date - Text filter for now)
  {
    accessorKey: 'page_summary.first_seen', // Access nested property
    header: 'First Seen',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) =>
      row.original.page_summary?.first_seen?.split(' ')[0] ?? '-',
    enableSorting: true,
  },
];

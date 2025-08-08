'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

// Define the expected structure for a single anchor item
// Based on Clicks.so screenshot and potential DataForSEO fields
interface AnchorItem {
  anchor?: string;
  referring_domains?: number;
  referring_pages?: number; // Not explicitly shown, but might be available
  backlinks?: number;
  first_seen?: string;
  last_seen?: string;
  // Assuming 'type' might indicate dofollow/nofollow, etc. - needs clarification
  // type?: string;
}

// Extend FilterFns interface to include our custom filters
// (This might be redundant if declared globally or in another columns file,
// but including it here ensures this file is self-contained for type checking)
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
// Custom filter function for number range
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

export const anchorsColumns: ColumnDef<AnchorItem>[] = [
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
  // Column: Referring Domains (Number Range Filter)
  {
    accessorKey: 'referring_domains',
    header: 'Referring Domains',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.referring_domains?.toLocaleString() ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Column: Backlinks (Number Range Filter)
  {
    accessorKey: 'backlinks',
    header: 'Backlinks',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.backlinks?.toLocaleString() ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Column: First Seen (Date - Text filter for now)
  {
    accessorKey: 'first_seen',
    header: 'First Seen',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => row.original.first_seen?.split(' ')[0] ?? '-',
    enableSorting: true,
  },
];

'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';

import { formatNumber } from '@/utils/number-functions'; // Assuming util exists

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
interface ResourceItem {
  url?: string;
  status_code?: number;
  resource_type?: string;
  size?: number;
  fetch_time?: string;
  meta?: {
    title?: string;
    width?: number;
    height?: number;
    original_width?: number;
    original_height?: number;
    alternative_text?: string; // Added alt text
  };
  // Add other relevant fields
}

// --- Type Declarations for TanStack Table Extensions ---
declare module '@tanstack/react-table' {
  interface FilterFns {
    fuzzyText: FilterFn<unknown>;
    inNumberRange: FilterFn<unknown>;
  }
  interface ColumnMeta<TData extends unknown, TValue> {
    filterVariant?: 'text' | 'range';
  }
}

// --- Filter Function Definitions ---
const inNumberRangeFilterFn: FilterFn<any> = (
  row: Row<any>,
  columnId: string,
  value: [number | undefined, number | undefined],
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

const getStatusColor = (
  code?: number,
): 'default' | 'destructive' | 'secondary' | 'outline' => {
  if (!code) return 'secondary';
  if (code >= 200 && code < 300) return 'default';
  if (code >= 400 && code < 500) return 'destructive';
  if (code >= 500) return 'outline';
  if (code >= 300 && code < 400) return 'secondary';
  return 'secondary';
};

// --- Column Definitions ---
export const siteAuditResourcesColumns: ColumnDef<ResourceItem>[] = [
  {
    accessorKey: 'url',
    header: 'Resource URL',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ row }) => renderLink(row.original.url, row.original.url),
    enableSorting: true,
  },
  {
    accessorKey: 'resource_type',
    header: 'Type',
    meta: { filterVariant: 'text' }, // Could be select filter later
    filterFn: 'fuzzyText',
    cell: ({ row }) => row.original.resource_type || '-',
    enableSorting: true,
  },
  {
    accessorKey: 'status_code',
    header: 'Status',
    meta: { filterVariant: 'range' },
    filterFn: 'inNumberRange',
    cell: ({ row }) => {
      const code = row.original.status_code;
      return code ? <Badge variant={getStatusColor(code)}>{code}</Badge> : '-';
    },
    enableSorting: true,
  },
  {
    accessorKey: 'size',
    header: 'Size (KB)',
    meta: { filterVariant: 'range' },
    filterFn: 'inNumberRange',
    cell: ({ row }) => {
      const size = row.original.size;
      return size ? (
        <div className='text-right'>{formatNumber(size / 1024)}</div>
      ) : (
        <div className='text-right'>-</div>
      );
    },
    enableSorting: true,
  },
  // Add Alt Text column (specifically for images)
  {
    accessorKey: 'meta.alternative_text',
    header: 'Alt Text',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ row }) => {
      // Only show alt text if it's an image resource
      if (row.original.resource_type === 'image') {
        const altText = row.original.meta?.alternative_text;
        return altText ? (
          <span title={altText} className='block max-w-[150px] truncate'>
            {altText}
          </span>
        ) : (
          <span className='text-xs italic text-muted-foreground'>
            (Missing)
          </span>
        );
      }
      return <span className='text-xs text-muted-foreground'>-</span>; // Not applicable for non-images
    },
    enableSorting: true,
  },
  // Add more columns like fetch_time if needed
];

'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';

import { formatNumber } from '@/utils/number-functions'; // Assuming a number formatting util exists

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
// Define interface for the nested checks object within a page item
interface PageItemChecks {
  no_image_alt?: boolean;
  no_h1_tag?: boolean;
  title_too_short?: boolean;
  title_too_long?: boolean;
  low_character_count?: boolean;
  no_description?: boolean;
  duplicate_meta_tags?: boolean;
  is_4xx_code?: boolean;
  // Add ALL relevant boolean checks from the /on_page/pages endpoint data
  [key: string]: boolean | undefined | number | null; // Allow other checks
}

interface PageItem {
  url?: string;
  status_code?: number;
  size?: number;
  meta?: {
    title?: string;
    // other meta tags?
  };
  onpage_score?: number;
  fetch_time?: string;
  checks?: PageItemChecks; // Use the nested checks interface
  // Add other relevant fields from the actual response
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

// Removed explicit booleanEqualsFilterFn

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
  if (code >= 200 && code < 300) return 'default'; // Success (Green)
  if (code >= 400 && code < 500) return 'destructive'; // Client Error (Red)
  if (code >= 500) return 'outline'; // Server Error (Orange/Outline)
  if (code >= 300 && code < 400) return 'secondary'; // Redirect (Gray)
  return 'secondary';
};

// --- Column Definitions ---
export const siteAuditPagesColumns: ColumnDef<PageItem>[] = [
  {
    accessorKey: 'url',
    header: 'URL',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ row }) => renderLink(row.original.url, row.original.url),
    enableSorting: true,
  },
  {
    id: 'title', // Use explicit ID
    accessorFn: (row) => row.meta?.title, // Use accessorFn for safe access
    header: 'Title',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ getValue }) => {
      // Use getValue() which uses the accessorFn
      const title = getValue<string | undefined | null>();
      return <span title={title ?? undefined}>{title || '-'}</span>;
    },
    enableSorting: true,
  },
  {
    accessorKey: 'status_code',
    header: 'Status',
    meta: { filterVariant: 'range' }, // Allow filtering by status code range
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
      // Assuming size is in bytes, convert to KB
      return size ? (
        <div className='text-right'>{formatNumber(size / 1024)}</div>
      ) : (
        <div className='text-right'>-</div>
      );
    },
    enableSorting: true,
  },
  {
    accessorKey: 'onpage_score', // Example field
    header: 'On-Page Score',
    meta: { filterVariant: 'range' },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>{row.original.onpage_score ?? '-'}</div>
    ),
    enableSorting: true,
  },
  // Add hidden column for filtering by 'no_image_alt' issue
  {
    id: 'no_image_alt', // Use the check key as the ID
    accessorFn: (row) => row.checks?.no_image_alt, // Switch back to accessorFn
    header: 'Has No Image Alt Issue',
    // No cell renderer needed if hidden
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals', // Use built-in equals
    meta: {
      // No filterVariant needed if we filter programmatically
    },
    // To hide by default, manage column visibility state in DataTable or page
  },
  // --- Add hidden columns for relevant boolean checks for filtering ---
  // These columns are intended to be filterable but not visible by default.
  // Visibility should be managed in the DataTable component or page state if needed.
  {
    id: 'is_4xx_code',
    accessorFn: (row) => row.checks?.is_4xx_code,
    header: 'Issue: 4xx Error', // Header for reference, column usually hidden
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  {
    id: 'title_too_long',
    accessorFn: (row) => row.checks?.title_too_long,
    header: 'Issue: Title Too Long',
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  {
    id: 'no_h1_tag',
    accessorFn: (row) => row.checks?.no_h1_tag,
    header: 'Issue: No H1 Tag',
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  {
    id: 'title_too_short',
    accessorFn: (row) => row.checks?.title_too_short,
    header: 'Issue: Title Too Short',
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  {
    id: 'low_character_count',
    accessorFn: (row) => row.checks?.low_character_count,
    header: 'Issue: Low Character Count',
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  {
    id: 'no_description',
    accessorFn: (row) => row.checks?.no_description,
    header: 'Issue: No Description',
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  {
    id: 'duplicate_meta_tags',
    accessorFn: (row) => row.checks?.duplicate_meta_tags,
    header: 'Issue: Duplicate Meta Tags',
    enableSorting: false,
    enableColumnFilter: true,
    filterFn: 'equals',
  },
  // Note: 'no_image_alt' is already defined above (lines 165-177)
  // Add other check columns here if needed following the same pattern
  // Add other visible columns if needed (e.g., fetch_time)
];

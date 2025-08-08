'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
// Based on DataForSEO OnPage Issues endpoint structure
interface IssueItem {
  check_group?: string; // e.g., "on_page", "links"
  check_code?: number;
  check_id?: string; // e.g., "is_http"
  issue_type?: string; // e.g., "error", "warning"
  title?: string; // e.g., "HTTPS page links to HTTP page"
  description?: string;
  affected_pages?: number;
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
const getIssueTypeVariant = (
  type?: string,
): 'destructive' | 'outline' | 'secondary' => {
  switch (type?.toLowerCase()) {
    case 'error':
      return 'destructive';
    case 'warning':
      return 'outline'; // Use outline for warning (often yellow/orange theme)
    default:
      return 'secondary';
  }
};

// --- Column Definitions ---
export const siteAuditIssuesColumns: ColumnDef<IssueItem>[] = [
  {
    accessorKey: 'title',
    header: 'Issue',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ row }) => (
      <span title={row.original.description ?? row.original.title ?? undefined}>
        {row.original.title || '-'}
      </span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: 'issue_type',
    header: 'Type',
    meta: { filterVariant: 'text' }, // Could be select filter later
    filterFn: 'fuzzyText',
    cell: ({ row }) => {
      const type = row.original.issue_type;
      return type ? (
        <Badge variant={getIssueTypeVariant(type)}>{type}</Badge>
      ) : (
        '-'
      );
    },
    enableSorting: true,
  },
  {
    accessorKey: 'check_group',
    header: 'Group',
    meta: { filterVariant: 'text' },
    filterFn: 'fuzzyText',
    cell: ({ row }) => row.original.check_group || '-',
    enableSorting: true,
  },
  {
    accessorKey: 'affected_pages',
    header: 'Affected Pages',
    meta: { filterVariant: 'range' },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.affected_pages?.toLocaleString() ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Add more columns as needed based on available data
];

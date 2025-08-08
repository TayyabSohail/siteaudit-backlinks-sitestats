'use client';

import { rankItem } from '@tanstack/match-sorter-utils';
import { ColumnDef, FilterFn, Row } from '@tanstack/react-table';

import Favicon from '@/components/common/favicon';

// Define the expected structure for a single competitor item
interface CompetitorItem {
  target?: string; // The competitor domain
  rank?: number;
  intersections?: number; // Number of common referring domains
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
  // Ensure URL starts with http:// or https:// for external links
  const safeUrl = url.startsWith('http') ? url : `//${url}`;
  const displayText = text || url;
  return (
    <a
      href={safeUrl}
      target='_blank'
      rel='noopener noreferrer'
      className='truncate text-blue-600 hover:underline'
      title={title || url}
    >
      {displayText}
    </a>
  );
};

export const competitorsColumns: ColumnDef<CompetitorItem>[] = [
  // Column: Domain (Text Filter)
  {
    accessorKey: 'target',
    header: 'Domain',
    meta: {
      filterVariant: 'text',
    },
    filterFn: 'fuzzyText',
    cell: ({ row }) => {
      const target = row.original.target;
      return (
        <div className='flex items-center space-x-2'>
          <Favicon
            src={`https://www.google.com/s2/favicons?domain=${target}&sz=16`}
            title={target ?? ''}
            className='size-4 flex-shrink-0'
          />
          {renderLink(target, target)}
        </div>
      );
    },
    enableSorting: true,
  },
  // Column: Intersections (Number Range Filter)
  {
    accessorKey: 'intersections',
    header: 'Intersections',
    meta: {
      filterVariant: 'range',
    },
    filterFn: 'inNumberRange',
    cell: ({ row }) => (
      <div className='text-right'>
        {row.original.intersections?.toLocaleString() ?? '-'}
      </div>
    ),
    enableSorting: true,
  },
  // Column: Rank (Number Range Filter) - Optional, uncomment if needed
  // {
  //   accessorKey: 'rank',
  //   header: 'Rank',
  //   meta: {
  //     filterVariant: 'range',
  //   },
  //   filterFn: 'inNumberRange',
  //   cell: ({ row }) => (
  //     <div className='text-right'>{row.original.rank ?? '-'}</div>
  //   ),
  //   enableSorting: true,
  // },
];

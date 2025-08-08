'use client';

import { ColumnDef } from '@tanstack/react-table';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import { DataTableColumnHeader } from '@/components/ui/data-table/data-table-column-header';

import { formatNumber } from '@/utils/number-functions';

import { NumberCell } from '../number-cell';
import { SiteInfoCell } from '../site-info-cell';

export function useRankingColumns(): ColumnDef<SerpAnalysis>[] {
  return [
    {
      accessorKey: 'url',
      id: 'url',
      enableSorting: false,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='URL'
          tooltip='URL of search result'
          className='text-left font-bold'
        />
      ),
      cell: (cell) => <SiteInfoCell cell={cell} />,
      size: 400,
    },
    {
      accessorKey: 'urlKeywords',
      id: 'urlKeywords',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='URL Keywords'
          tooltip='Number of keywords ranking for this URL'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell
          cell={cell}
          higherIsBetter
          ranges={[50, 20, 0]}
          formatter={(value) => formatNumber(value)}
        />
      ),
      size: 150,
    },
    {
      id: 'urlTraffic',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='URL Traffic'
          tooltip='Estimated traffic for this URL'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell
          cell={cell}
          higherIsBetter
          ranges={[1000, 250, 0]}
          formatter={(value) => formatNumber(value)}
        />
      ),
      size: 150,
      accessorKey: 'urlTraffic',
    },
    {
      accessorKey: 'domainKeywords',
      id: 'domainKeywords',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Domain Keywords'
          tooltip='Number of keywords ranking for the domain'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell
          cell={cell}
          higherIsBetter
          ranges={[500, 100, 0]}
          formatter={(value) => formatNumber(value)}
        />
      ),
      size: 150,
    },
    {
      accessorKey: 'domainTraffic',
      id: 'domainTraffic',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Domain Traffic'
          tooltip='Estimated traffic for the domain'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell
          cell={cell}
          higherIsBetter
          ranges={[10000, 250, 0]}
          formatter={(value) => formatNumber(value)}
        />
      ),
      size: 150,
    },
  ];
}

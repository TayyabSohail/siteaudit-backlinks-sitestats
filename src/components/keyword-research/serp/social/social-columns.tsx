'use client';

import { ColumnDef } from '@tanstack/react-table';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import { DataTableColumnHeader } from '@/components/ui/data-table/data-table-column-header';

import { NumberCell } from '../number-cell';
import { SiteInfoCell } from '../site-info-cell';

export function useSocialColumns(): ColumnDef<SerpAnalysis>[] {
  return [
    {
      accessorKey: 'url',
      id: 'url',
      enableSorting: false,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='URL'
          tooltip='URL of the source'
          className='text-left font-bold'
        />
      ),
      cell: (cell) => <SiteInfoCell cell={cell} className='max-w-80' />,
      size: 400,
    },

    {
      accessorKey: 'facebook',
      id: 'facebook',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Facebook'
          tooltip='Facebook Shares of the URL'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell cell={cell} ranges={[100, 20, 0]} higherIsBetter />
      ),
      size: 50,
    },

    {
      accessorKey: 'pinterest',
      id: 'pinterest',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Pinterest'
          tooltip='Pinterest Shares of the URL'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell cell={cell} ranges={[50, 10, 0]} higherIsBetter />
      ),

      size: 50,
    },
  ];
}

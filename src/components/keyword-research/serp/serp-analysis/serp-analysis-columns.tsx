'use client';

import { ColumnDef } from '@tanstack/react-table';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import { DataTableColumnHeader } from '@/components/ui/data-table/data-table-column-header';

import { cn } from '@/lib/utils';

import { NumberCell } from '../number-cell';
import { SiteInfoCell } from '../site-info-cell';

export function useSerpAnalysisColumns(): ColumnDef<SerpAnalysis>[] {
  return [
    {
      accessorKey: 'url',
      id: 'url',
      enableSorting: false,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='URL'
          tooltip='Url of search result'
          className='text-left font-bold'
        />
      ),
      cell: (cell) => <SiteInfoCell cell={cell} />,
      size: 350,
    },

    {
      accessorKey: 'pa',
      id: 'pa',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='PA'
          tooltip='Page Authority'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell cell={cell} ranges={[29, 59, Number.POSITIVE_INFINITY]} />
      ),
      size: 60,
    },

    {
      accessorKey: 'da',
      id: 'da',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='DA'
          tooltip='Domain Authority'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell cell={cell} ranges={[29, 65, Number.POSITIVE_INFINITY]} />
      ),
      size: 60,
    },

    {
      accessorKey: 'doms',
      id: 'doms',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Doms'
          tooltip='Amount of Unique Linking Domains to the Url'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell cell={cell} ranges={[24, 70, Number.POSITIVE_INFINITY]} />
      ),
      size: 80,
    },

    {
      accessorKey: 'domsD',
      id: 'domsD',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='DomsD'
          tooltip='Amount of Unique Linking Domains to the entire domain'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell cell={cell} ranges={[13, 51, Number.POSITIVE_INFINITY]} />
      ),
      size: 80,
    },

    {
      accessorKey: 'auth',
      id: 'auth',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Auth'
          tooltip=' External Do Follow Authority Links'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell
          cell={cell}
          ranges={[174, 2554, Number.POSITIVE_INFINITY]}
        />
      ),
      size: 80,
    },

    {
      accessorKey: 'links',
      id: 'links',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Links'
          tooltip='Total Number of Backlinks'
          className='text-center'
        />
      ),
      cell: (cell) => (
        <NumberCell
          cell={cell}
          ranges={[903, 4377, Number.POSITIVE_INFINITY]}
        />
      ),
      size: 80,
    },

    {
      accessorKey: 'hasURLs',
      id: 'hasURLs',
      enableSorting: false,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='URL'
          tooltip='Keyword in URL'
          className='pl-2 text-center font-bold'
        />
      ),
      cell: ({ getValue }) => {
        const hasURLs = getValue<boolean>();
        return (
          <span
            className={cn(
              'flex w-full items-center justify-center rounded px-2 py-1 text-center font-semibold',
              {
                'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100':
                  !hasURLs,
                'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100':
                  hasURLs,
              },
            )}
          >
            {hasURLs ? 'Yes' : 'No'}
          </span>
        );
      },
      size: 60,
    },
  ];
}

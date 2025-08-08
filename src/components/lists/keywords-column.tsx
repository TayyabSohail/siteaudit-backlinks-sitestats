'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Loader2, Search } from 'lucide-react';

import { SearchOperator } from '@/schemas/keyword-search/search-operator';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/number-functions';

import { getScoreConfig } from '@/config/keyword';

import { Button } from '../ui/button';
import { DataTableColumnHeader } from '../ui/data-table/data-table-column-header';

import { KeywordRow } from '@/types/dao';

export const useKeywordColumns = ({
  handleSearchOperatorCount: searchOperatorCount,
  loadingItems,
}: {
  handleSearchOperatorCount: (
    keywords: KeywordRow[],
    operator: SearchOperator,
  ) => void;
  loadingItems: string[];
}) => {
  const columns: ColumnDef<KeywordRow>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label='Select all'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label='Select row'
          onClick={(e) => e.stopPropagation()}
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 80,
    },
    {
      accessorKey: 'keyword',
      header: ({ table, column }) => {
        const selectedRows = table.getSelectedRowModel().rows.length;
        const totalRows = table.getRowCount();
        const title = !selectedRows
          ? `Keyword (${totalRows})`
          : `Keyword (${selectedRows}/${totalRows})`;
        return <DataTableColumnHeader column={column} title={title} />;
      },
      cell: ({ row }) => {
        const keyword = row.getValue('keyword') as string;
        return (
          <Tooltip>
            <TooltipTrigger className='flex w-40 items-center whitespace-normal text-left'>
              {keyword}
              {loadingItems.includes(`score:${keyword}`) && (
                <Loader2 className='ml-2 size-4 animate-spin text-blue-600' />
              )}
            </TooltipTrigger>
            <TooltipContent className='text-xs'>{keyword}</TooltipContent>
          </Tooltip>
        );
      },
      // size: 400,
    },
    {
      accessorKey: 'volume',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Volume'
          tooltip='Monthly Search Volume'
        />
      ),
      cell: ({ getValue }) => {
        return (
          <div className='text-center'>
            {formatNumber(getValue() as number) || '-'}
          </div>
        );
      },
      size: 100,
      sortUndefined: 'last',
    },
    {
      accessorKey: 'cpc',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='CPC'
          tooltip='Cost per Click'
        />
      ),
      cell: ({ getValue }) => (
        <div className='text-center'>
          {formatNumber(getValue() as number, 2) || '-'}
        </div>
      ),
      size: 70,
      sortUndefined: 'last',
    },
    {
      accessorKey: 'ppc',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='PPC'
          tooltip='Amount of Advertiser Competition'
        />
      ),
      cell: ({ getValue }) => (
        <div className='text-center'>
          {formatNumber(getValue() as number, 2) || '-'}
        </div>
      ),
      size: 70,
      sortUndefined: 'last',
    },
    {
      accessorKey: 'score',
      size: 80,
      sortUndefined: 'last',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Score'
          tooltip='Keyword Difficulty Score'
        />
      ),
      cell: ({ row }) => {
        const score = row.getValue('score') as number;
        const hasSearched = typeof score === 'number';
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className='flex h-7 w-full items-center justify-center'
          >
            {score ? (
              <div
                className={cn(
                  'rounded px-2 py-1 text-xs font-semibold',
                  getScoreConfig(score).color,
                )}
              >
                {score.toFixed(0)}
              </div>
            ) : hasSearched ? (
              '-'
            ) : (
              <Button
                // isLoading={
                //   isSearchingScore && scoreInput?.primaryKeyword === keyword
                // }
                className='size-7 rounded'
                variant='info'
                size='icon'
                effect='gooeyRight'
              >
                <Search className='size-3' />
              </Button>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'allInTitle',
      size: 120,
      sortUndefined: 'last',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='All in Title'
          tooltip='Number of web pages that contain the exact keyword phrase in the title tag. Uses Google’s allintitle:"keyword" search operator.'
        />
      ),
      cell: ({ row }) => {
        const allInTitle = row.original.allInTitle;
        const keyword = row.original.keyword;
        const hasSearched = typeof allInTitle === 'number';
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className='flex h-7 w-full items-center justify-center'
          >
            {allInTitle ? (
              <div className={cn('rounded px-2 py-1 text-xs font-semibold')}>
                {formatNumber(allInTitle)}
              </div>
            ) : hasSearched ? (
              '-'
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    isLoading={loadingItems.includes(`allintitle:${keyword}`)}
                    className='size-7 rounded'
                    variant='info'
                    size='icon'
                    effect='gooeyRight'
                    onClick={(e) => {
                      e.stopPropagation();
                      searchOperatorCount([row.original], 'allintitle');
                    }}
                  >
                    <Search className='size-3' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side='top'
                  align='center'
                  sideOffset={4}
                  className='max-w-48 text-center text-xs font-normal'
                >
                  Number of web pages that contain the keyword in the title
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'allInUrl',
      size: 150,
      sortUndefined: 'last',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='All in URL'
          tooltip='Number of web pages that contain the exact keyword phrase in the URL. Uses Google’s allinurl:"keyword" search operator.'
        />
      ),
      cell: ({ row }) => {
        const allInUrl = row.original.allInUrl;
        const keyword = row.original.keyword;
        const hasSearched = typeof allInUrl === 'number';
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className='flex h-7 w-full items-center justify-center'
          >
            {allInUrl ? (
              <div className={cn('rounded px-2 py-1 text-xs font-semibold')}>
                {formatNumber(allInUrl)}
              </div>
            ) : hasSearched ? (
              '-'
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    isLoading={loadingItems.includes(`allinurl:${keyword}`)}
                    className='size-7 rounded'
                    variant='info'
                    size='icon'
                    effect='gooeyRight'
                    onClick={(e) => {
                      e.stopPropagation();
                      searchOperatorCount([row.original], 'allinurl');
                    }}
                  >
                    <Search className='size-3' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side='top'
                  align='center'
                  sideOffset={4}
                  className='max-w-48 text-center text-xs font-normal'
                >
                  Number of web pages that contain the keyword in the URL
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  return columns;
};

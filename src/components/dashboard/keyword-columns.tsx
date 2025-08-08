'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';

import { useSearchOperatorForKeywords } from '@/hooks/actions/keyword-search-operator';
import { useSearchKeyword } from '@/hooks/actions/search-keyword';

import { KeywordSummary } from '@/schemas/keyword-search/base-keyword';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { useKeywordSearchStore } from '@/lib/store/keyword-search';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/number-functions';

import { getScoreConfig } from '@/config/keyword';

import { Button } from '../ui/button';
import { DataTableColumnHeader } from '../ui/data-table/data-table-column-header';

export const useKeywordColumns = () => {
  const { input: searchbarState } = useKeywordSearchStore();
  const {
    input: scoreInput,
    isPending: isSearchingScore,
    execute: searchKeywordScore,
  } = useSearchKeyword();
  const { execute: searchOperatorCount, loadingItems } =
    useSearchOperatorForKeywords();

  const columns: ColumnDef<KeywordSummary>[] = [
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
      cell: ({ row }) => (
        <Tooltip>
          <TooltipTrigger className='w-40 whitespace-normal text-left'>
            {row.getValue('keyword')}
          </TooltipTrigger>
          <TooltipContent className='text-xs'>
            {row.getValue('keyword')}
          </TooltipContent>
        </Tooltip>
      ),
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
        const keyword = row.getValue('keyword') as string;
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
                isLoading={isSearchingScore && scoreInput?.keyword === keyword}
                className='size-7 rounded'
                variant='info'
                size='icon'
                effect='gooeyRight'
                onClick={(e) => {
                  e.stopPropagation();
                  if (searchbarState) {
                    searchKeywordScore({
                      locationCode: searchbarState.locationCode,
                      keyword,
                      keywordFunction: 'google_related_keywords',
                      searchType: 'score',
                      limit: 1,
                      depth: 0,
                    });
                  }
                }}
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
        const hasSearched =
          typeof allInTitle === 'number' || allInTitle === null;
        return (
          <div
            className='flex h-7 w-full items-center justify-center'
            onClick={(e) => e.stopPropagation()}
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
                    // disabled={isSearchingOperatorCount}
                    className='size-7 rounded'
                    variant='info'
                    size='icon'
                    effect='gooeyRight'
                    onClick={(e) => {
                      e.stopPropagation();
                      if (searchbarState) {
                        searchOperatorCount({
                          locationCode: searchbarState.locationCode,
                          keywords: [keyword],
                          searchOperator: 'allintitle',
                        });
                      }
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
        const hasSearched = typeof allInUrl === 'number' || allInUrl === null;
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
                    // disabled={isSearchingOperatorCount}
                    className='size-7 rounded'
                    variant='info'
                    size='icon'
                    effect='gooeyRight'
                    onClick={(e) => {
                      e.stopPropagation();
                      if (searchbarState) {
                        searchOperatorCount({
                          locationCode: searchbarState.locationCode,
                          keywords: [keyword],
                          searchOperator: 'allinurl',
                        });
                      }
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

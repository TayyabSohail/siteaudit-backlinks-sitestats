'use client';

import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { Loader2, Search } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';

import { useSearchKeyword } from '@/hooks/actions/search-keyword';
import useLoadingItems from '@/hooks/use-loading-items';

import { KeywordMonthlySearches } from '@/schemas/keyword-search/base-keyword';
import { DeepDiveData } from '@/schemas/keyword-search/deep-dive';
import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';
import { checkSearchOperatorCount } from '@/actions/dataforseo/search-operator-count';
import { createLog } from '@/actions/logs';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { onError } from '@/lib/show-error-toast';
import { useKeywordSearchStore } from '@/lib/store/keyword-search';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/number-functions';

import { getScoreConfig } from '@/config/keyword';

import DomainHoverCard from './domain-hover-card';
import { Button } from '../../ui/button';
import { DataTableColumnHeader } from '../../ui/data-table/data-table-column-header';

export const useDeepDiveColumns = () => {
  const {
    loadingItems: allInLoadingItems,
    addLoadingItems,
    removeLoadingItems,
  } = useLoadingItems();
  const {
    input: searchbarState,
    addBulkKeywordsScore,
    loadingItems: scoreLoadingItems,
  } = useKeywordSearchStore();
  const {
    input: scoreInput,
    isPending: isSearchingScore,
    execute: searchKeywordScore,
  } = useSearchKeyword();
  const { execute: searchOperatorCount } = useAction(checkSearchOperatorCount, {
    onSuccess: ({ data }) => {
      if (!data) return;
      const newKeywordsData = data.data.map(({ keyword, value }) => ({
        keyword,
        ...(data.searchOperator === 'allintitle' && { allInTitle: value }),
        ...(data.searchOperator === 'allinurl' && { allInUrl: value }),
      }));
      addBulkKeywordsScore({
        keywords: newKeywordsData,
        location: data.location,
      });
    },
    onError,
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      createLog({
        response,
        error,
        input,
        action_name: `${input.searchOperator}_search`,
        cost: result.data?.cost,
      });
      removeLoadingItems(
        result.data?.data.map(
          ({ keyword }) => `${result.data?.searchOperator}:${keyword}`,
        ) || [],
      );
    },
    onExecute({ input }) {
      addLoadingItems(
        input.keywords.map((keyword) => `${input.searchOperator}:${keyword}`) ||
          [],
      );
    },
  });

  const columns: ColumnDef<DeepDiveData>[] = [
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
      id: 'keyword',
      accessorFn: (row) => row.summary.keyword,
      header: ({ table }) => {
        const selectedRows = table.getSelectedRowModel().rows.length;
        const totalRows = table.getRowCount();
        return (
          <div>
            Keyword{' '}
            <span className='ml-1 text-xs text-muted-foreground'>
              {!selectedRows
                ? `(${totalRows})`
                : `(${selectedRows}/${totalRows})`}
            </span>
          </div>
        );
      },
      cell: ({ getValue }) => {
        const keyword = getValue<string>();
        return (
          <Tooltip>
            <TooltipTrigger className='flex w-80 items-center whitespace-normal text-left'>
              <span>{keyword}</span>
              {scoreLoadingItems.includes(`score:${keyword}`) && (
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
      id: 'volume',
      accessorFn: (row) => row.summary.volume,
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
      id: 'cpc',
      accessorFn: (row) => row.summary.cpc,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='CPC'
          tooltip='Cost per Click'
        />
      ),
      cell: ({ getValue }) => {
        return (
          <div className='text-center'>
            {formatNumber(getValue() as number) || '-'}
          </div>
        );
      },
      size: 70,
      sortUndefined: 'last',
    },
    {
      id: 'ppc',
      accessorFn: (row) => row.summary.ppc,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='PPC'
          tooltip='Amount of Advertiser Competition'
        />
      ),
      cell: ({ getValue }) => {
        return (
          <div className='text-center'>
            {formatNumber(getValue() as number) || '-'}
          </div>
        );
      },
      size: 70,
      sortUndefined: 'last',
    },
    {
      id: 'trend',
      accessorFn: (row) => row.monthlySearches,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Trends'
          tooltip='Trailing 12 months of search trends'
        />
      ),
      cell: ({ getValue }) => {
        const trends = getValue<KeywordMonthlySearches[] | undefined>();
        if (!trends) return '-';

        const maxVolume = Math.max(
          ...trends.map((trend) => trend.search_volume || 0),
        );
        return (
          <div className='z-10 flex h-6 items-end gap-px text-center'>
            {trends.map((trend, index) => (
              <Tooltip key={index}>
                <TooltipTrigger
                  style={{
                    height: `${((trend.search_volume || maxVolume * 0.01) / maxVolume) * 100}%`,
                  }}
                  className='w-1 bg-blue-600 transition-colors hover:bg-blue-800'
                />
                <TooltipContent side='top' align='center'>
                  {trend.year}{' '}
                  {format(new Date(2000, (trend.month || 1) - 1), 'MMMM')} -{' '}
                  {(((trend.search_volume || 0) / maxVolume) * 100).toFixed(0)}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        );
      },
      size: 70,
      sortUndefined: 'last',
    },
    {
      id: 'da3',
      accessorFn: (row) => {
        const serpAnalysis = row.serpAnalysis;
        if (!serpAnalysis) return '-';
        const sumOfFirst3 = serpAnalysis
          .slice(0, 3)
          .reduce((acc, curr) => acc + (curr.da || 0), 0);
        return (sumOfFirst3 / 3).toFixed(0);
      },
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='DA³'
          tooltip='The average domain authority of the top 3 results'
        />
      ),
      cell: ({ getValue }) => {
        const da3 = getValue<string>();
        return <div className='text-center'>{da3}</div>;
      },
      size: 70,
      sortUndefined: 'last',
    },
    {
      id: 'ranking_pages',
      accessorFn: (row) => row.serpAnalysis || [],
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Ranking Pages'
          tooltip='The URLs shown on the search engine results page'
        />
      ),
      cell: ({ getValue }) => {
        const rankingPages = getValue<SerpAnalysis[]>();
        return (
          <div
            className='flex min-w-52 gap-1'
            onClick={(e) => e.stopPropagation()}
          >
            {rankingPages.map((page, index) => (
              <DomainHoverCard key={index} data={page} />
            ))}
          </div>
        );
      },
      size: 70,
      sortUndefined: 'last',
    },
    {
      id: 'score',
      accessorFn: (row) => row.summary.score,
      size: 80,
      sortUndefined: 'last',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Score'
          tooltip='Keyword Difficulty Score'
        />
      ),
      cell: ({ row, getValue }) => {
        const score = getValue<number | null>();
        const keyword = row.original.summary.keyword;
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
        const allInTitle = row.original.summary.allInTitle;
        const keyword = row.original.summary.keyword;
        const hasSearched =
          typeof allInTitle === 'number' || allInTitle === null;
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
                    isLoading={allInLoadingItems.includes(
                      `allintitle:${keyword}`,
                    )}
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
        const allInUrl = row.original.summary.allInUrl;
        const keyword = row.original.summary.keyword;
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
                    isLoading={allInLoadingItems.includes(
                      `allinurl:${keyword}`,
                    )}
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

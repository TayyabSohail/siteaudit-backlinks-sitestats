'use client';

import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type RowSelectionState,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { Check, Globe } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { MdTitle } from 'react-icons/md';
import { toast } from 'sonner';

import { useCompareKeywords } from '@/hooks/actions/compare-keywords';
import { useSearchOperatorForKeywords } from '@/hooks/actions/keyword-search-operator';
import { useSearchKeyword } from '@/hooks/actions/search-keyword';

import type { DeepDiveData } from '@/schemas/keyword-search/deep-dive';
import { deepDiveBulkSearch } from '@/actions/dataforseo/bulk-search-detailed';
import { createLog } from '@/actions/logs';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { removeDuplicateKeywords } from '@/lib/helpers/keyword';
import { useFilterStore } from '@/lib/store/keyword-filters';
import { useKeywordHistoryStore } from '@/lib/store/keyword-history';
import { useKeywordSearchStore } from '@/lib/store/keyword-search';
import {
  hasPurchaseIntent,
  isComparison,
  isLocal,
  isLongTail,
  isQuestion,
} from '@/utils/category-filter-utils';
import { filterKeyword } from '@/utils/filter-utils';
import { getCountryFromDFSCode } from '@/constants/dataforseo/locations';

import { useDeepDiveColumns } from './deep-dive-columns';
import { KeywordCategoryFilters } from './keyword-category-filters';
import { KeywordsTableTools } from '../top-bar/keyword-table-tools';
import { DataFallbackWrapper } from '../../common/data-fallback';
import { EmptyCard } from '../../common/empty-card';
import { CompareModal } from '../../dashboard/compare-modal';
import { DataTableSkeleton } from '../../ui/data-table/data-table-skeleton';

export function DeepDiveTable() {
  const { result, metadata, input, addBulkKeywordsScore, getKeywordInfo } =
    useKeywordSearchStore();
  const { activeFilters } = useFilterStore();
  const { getKeywordHistoryData, addKeywordHistory } = useKeywordHistoryStore();
  const { executeAsync: compareKeywordsAction } = useCompareKeywords();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filtersContainer, setFiltersContainer] = useState<HTMLElement | null>(
    null,
  );
  const [activeCategory, setActiveCategory] = useState('All Keywords');
  const { executeAsync: searchOperatorCount } = useSearchOperatorForKeywords();

  const { executeAsync: bulkSearchAction } = useAction(deepDiveBulkSearch, {
    onSuccess({ input, data }) {
      if (data) {
        const location =
          getCountryFromDFSCode(input.locationCode)?.countryCode || 'US';
        addBulkKeywordsScore({
          keywords: data.detailedKeywords.map((keyword) => keyword.summary),
          location,
        });
        data.detailedKeywords.forEach((data) => {
          addKeywordHistory({
            ...data,
            input: {
              keywordFunction: 'google_related_keywords',
              keyword: data.summary.keyword,
              locationCode: input.locationCode,
              limit: 1,
              depth: 0,
              searchType: 'score',
            },
          });
        });
      }
    },
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      createLog({
        response,
        error,
        input,
        action_name: 'bulk_search',
        cost: result.data?.cost,
      });
    },
  });
  const { executeAsync: searchKeywordScore } = useSearchKeyword();
  // Memoize this to prevent re-renders if result hasn't changed
  const deepdiveData: DeepDiveData[] = useMemo(() => {
    // First part: Calculate uniqueKeywords (formerly its own useMemo)
    const list = result?.keywordsList || [];
    const location =
      getCountryFromDFSCode(input?.locationCode)?.countryCode || 'US';
    const refinedKeywords = list.map((keyword) => {
      const keywordData = getKeywordInfo(keyword, location);
      if (keywordData) return keywordData;
      return { keyword };
    });
    const uniqueKeywords = removeDuplicateKeywords(refinedKeywords);

    // Second part: Process uniqueKeywords to create deepdiveData
    return uniqueKeywords
      .map((summary) => {
        if (!input) return { summary };
        const historyData = getKeywordHistoryData({
          keyword: summary.keyword,
          searchType: 'score',
          limit: 1,
          depth: 0,
          keywordFunction: 'google_related_keywords',
          locationCode: input.locationCode,
        });
        if (historyData?.isSearchRecent) {
          return {
            summary: {
              ...historyData.data.summary,
              ...summary,
            },
            monthlySearches: historyData.data.monthlySearches,
            serpAnalysis: historyData.data.serpAnalysis,
          };
        }
        return { summary };
      })
      .filter((keyword) => filterKeyword(keyword.summary, activeFilters));
  }, [result, input, activeFilters]);

  // Apply category filters
  const filteredByCategory = useMemo(() => {
    if (activeCategory === 'All Keywords') {
      return deepdiveData;
    }

    return deepdiveData.filter((item) => {
      const keyword = item.summary.keyword;

      switch (activeCategory) {
        case 'Questions':
          return isQuestion(keyword);
        case 'Purchase Intent':
          return hasPurchaseIntent(keyword);
        case 'Comparison':
          return isComparison(keyword);
        case 'Local':
          return isLocal(keyword);
        case 'Long Tail':
          return isLongTail(keyword);
        default:
          return true;
      }
    });
  }, [deepdiveData, activeCategory]);

  const selectedKeywords = Object.keys(rowSelection).filter(
    (key) => rowSelection[key],
  );

  // Get memoized columns
  const columns = useDeepDiveColumns();

  // Create the table instance with memoization
  const table = useReactTable({
    data: filteredByCategory,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: { rowSelection, sorting },
    enableRowSelection: true,
    getRowId: (row) => row.summary.keyword,
  });
  useEffect(() => {
    setFiltersContainer(document.getElementById('filters-root'));
  }, []);

  const handleBulkSearchAllInTitle = () => {
    const keywordsWithNoScore = selectedKeywords.filter((keyword) => {
      const word = filteredByCategory.find(
        (k) => k.summary.keyword === keyword,
      );
      return !word?.summary.allInTitle;
    });
    if (keywordsWithNoScore.length === 0)
      return toast.error(
        'Please at least one keyword with no "All in Title" data',
      );
    const promise = searchOperatorCount({
      keywords: keywordsWithNoScore,
      locationCode: input?.locationCode || 2840,
      searchOperator: 'allintitle',
    });
    toast.promise(promise, {
      loading: `Searching for ${keywordsWithNoScore.length} keywords...`,
      success: () => {
        return 'Bulk search completed';
      },
      error: 'Bulk search failed',
      position: 'bottom-center',
    });
  };

  const handleBulkSearchAllInUrl = () => {
    const keywordsWithNoScore = selectedKeywords.filter((keyword) => {
      const word = filteredByCategory.find(
        (k) => k.summary.keyword === keyword,
      );
      return !word?.summary.allInUrl;
    });
    if (keywordsWithNoScore.length === 0)
      return toast.error(
        'Please at least one keyword with no "All in URL" data',
      );
    const promise = searchOperatorCount({
      keywords: keywordsWithNoScore,
      locationCode: input?.locationCode || 2840,
      searchOperator: 'allinurl',
    });
    toast.promise(promise, {
      loading: `Searching for ${keywordsWithNoScore.length} keywords...`,
      success: () => {
        return 'Bulk search completed';
      },
      error: 'Bulk search failed',
      position: 'bottom-center',
    });
  };

  const handleBulkSearch = () => {
    if (selectedKeywords.length === 0)
      return toast.error('Please select at least one keyword');
    const bulkSearchPromise = bulkSearchAction({
      keywords: selectedKeywords,
      locationCode: input?.locationCode || 2840,
    });
    toast.promise(bulkSearchPromise, {
      loading: `Searching for ${selectedKeywords.length} keywords...`,
      success: () => {
        return 'Bulk search completed';
      },
      error: 'Bulk search failed',
      position: 'bottom-center',
    });
  };

  const handleCompare = () => {
    if (selectedKeywords.length < 2) {
      toast.error('Please select at least 2 keywords for comparison');
      return;
    }
    const promise = compareKeywordsAction({
      keywords: selectedKeywords,
      locationCode: input?.locationCode || 2840,
    });
    toast.promise(promise, {
      loading: `Comparing ${selectedKeywords.length} keywords...`,
      success: () => {
        return 'Keywords compare completed';
      },
      error: 'Keywords compare failed',
      position: 'bottom-center',
    });
  };

  return (
    <DataFallbackWrapper
      metadata={metadata}
      skeleton={
        <DataTableSkeleton
          columnCount={5}
          rowCount={20}
          className='space-y-0'
          showViewOptions={false}
        />
      }
      dataName='Keywords'
      hideLoader={input?.searchType !== 'searchbar'}
      emptyState={
        <EmptyCard
          title='No Keywords Found'
          description='Try a different search? If you have applied filters, try removing them to see more results.'
          data={result?.hideLeftPane ? [] : deepdiveData}
          unStyled
          className='mt-10'
        />
      }
      className='min-h-20'
      hasNoData={deepdiveData.length === 0 || result?.hideLeftPane}
    >
      <CompareModal />

      <div className=' '>
        {filtersContainer &&
          createPortal(
            <KeywordsTableTools
              bulkCheckButtons={[
                {
                  label: 'Bulk Check Keywords',
                  onClick: handleBulkSearch,
                  Icon: Check,
                },
                {
                  label: 'Bulk Check All in Title',
                  onClick: handleBulkSearchAllInTitle,
                  Icon: MdTitle,
                },
                {
                  label: 'Bulk Check All in URL',
                  onClick: handleBulkSearchAllInUrl,
                  Icon: Globe,
                },
              ]}
              onCompare={handleCompare}
            />,
            filtersContainer,
          )}

        <KeywordCategoryFilters
          keywords={deepdiveData}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          className='mt-4'
        />

        <Table className='w-full rounded-lg'>
          <TableHeader className='bg-foreground/10'>
            <TableRow>
              {table.getHeaderGroups().map((headerGroup) =>
                headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={header.id === 'select' ? 'w-[30px]' : ''}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                )),
              )}
            </TableRow>
          </TableHeader>
          <TableBody className='bg-background'>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={() => {
                  searchKeywordScore({
                    keyword: row.original.summary.keyword,
                    searchType: 'score',
                    limit: 1,
                    depth: 0,
                    keywordFunction: 'google_related_keywords',
                    locationCode: input?.locationCode || 2840,
                  });
                }}
                className='cursor-pointer transition-colors hover:bg-muted'
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DataFallbackWrapper>
  );
}

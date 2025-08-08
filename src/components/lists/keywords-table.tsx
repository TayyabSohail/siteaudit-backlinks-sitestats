import { useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  RowSelectionState,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { Globe } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useMemo, useState } from 'react';
import { MdTitle } from 'react-icons/md';
import { toast } from 'sonner';

import { useKeywords } from '@/hooks/queries/lists';
import useLoadingItems from '@/hooks/use-loading-items';

import {
  KeywordMonthlySearches,
  KeywordSummary,
} from '@/schemas/keyword-search/base-keyword';
import { SearchOperator } from '@/schemas/keyword-search/search-operator';
import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';
import { searchQuickDifficulty } from '@/actions/dataforseo/quick-difficulty';
import { checkSearchOperatorCount } from '@/actions/dataforseo/search-operator-count';
import { updateKeywords } from '@/actions/keywords';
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
import { onError } from '@/lib/show-error-toast';
import { useFilterStore } from '@/lib/store/keyword-filters';
import { cn } from '@/lib/utils';
import { filterKeyword } from '@/utils/filter-utils';
import { getDFSCodeFromCountryCode } from '@/constants/dataforseo/locations';
import { queryKeys } from '@/constants/query-keys';

import { DeleteListsDialog } from './delete-lists-dialog';
import KeywordInfoDialog from './keyword-info-dialog';
import { useKeywordColumns } from './keywords-column';
import { MoveKeywordsDialog } from './move-keywords-dialog';
import { EmptyCard } from '../common/empty-card';
import BulkSearchDropdown from '../keyword-research/top-bar/bulk-search-dropdown';
import FilterDialog from '../keyword-research/top-bar/filter-dialog';
import { DataTableSkeleton } from '../ui/data-table/data-table-skeleton';

import { KeywordRow, ListView } from '@/types/dao';

type Props = {
  selectedList: ListView | null;
};

export type KeywordInfo = {
  summary: KeywordSummary;
  monthlySearches: KeywordMonthlySearches[];
  serpAnalysis: SerpAnalysis[];
} | null;

const DatabaseKeywordsTable = ({ selectedList }: Props) => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useKeywords(selectedList?.id || '');
  const keywords = data || [];
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const { activeFilters } = useFilterStore();
  const [searchedKeyword, setSearchedKeyword] = useState<KeywordInfo>(null);
  const [openModal, setOpenModal] = useState(false);
  const { loadingItems, addLoadingItems, removeLoadingItems } =
    useLoadingItems();

  const updateKeywordsAction = useAction(updateKeywords, {
    onExecute(args) {
      console.log('updating keywords', args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordsTable] });
    },
  });

  const searchKeywordInfoAction = useAction(searchQuickDifficulty, {
    onSuccess: ({ data }) => {
      if (!data) return;
      const { summary, monthlySearches, serpAnalysis } = data;
      setSearchedKeyword({ summary, monthlySearches, serpAnalysis });
      setOpenModal(true);
      updateKeywordsAction.execute({
        data: [summary],
        locationCode: getDFSCodeFromCountryCode(summary.location!),
      });
    },
    onError,
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      removeLoadingItems([`score:${input.primaryKeyword}`]);
      createLog({
        response,
        error,
        input,
        action_name: 'keyword_score',
        cost: result.data?.cost,
      });
    },
    onExecute({ input }) {
      addLoadingItems([`score:${input.primaryKeyword}`]);
    },
  });

  const searchOperatorAction = useAction(checkSearchOperatorCount, {
    onSuccess: ({ data }) => {
      if (!data) return;
      const newKeywordsData = data.data.map(({ keyword, value }) => ({
        keyword,
        ...(data.searchOperator === 'allintitle' && { allInTitle: value }),
        ...(data.searchOperator === 'allinurl' && { allInUrl: value }),
      }));
      console.log('newKeywordsData', newKeywordsData);
      updateKeywordsAction.execute({
        data: newKeywordsData,
        locationCode: getDFSCodeFromCountryCode(data.location),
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
  const handleSearchOperatorCount = (
    keywords: KeywordRow[],
    operator: SearchOperator,
  ) => {
    if (keywords.length === 0) {
      toast.error('Please select at least one keyword');
      return;
    }
    const promise = searchOperatorAction.executeAsync({
      keywords: keywords.map((k) => k.keyword),
      locationCode: keywords[0].locationCode,
      searchOperator: operator,
    });
    toast.promise(promise, {
      loading: `Searching for ${keywords.length} keywords...`,
      success: () => {
        return 'Keywords search completed';
      },
      error: 'Keywords search failed',
      position: 'bottom-center',
    });
  };

  const columns = useKeywordColumns({
    handleSearchOperatorCount,
    loadingItems,
  });

  const filteredKeywords = useMemo(() => {
    const uniqueKeywords = removeDuplicateKeywords(keywords || []);
    return uniqueKeywords.filter((keyword) =>
      filterKeyword(keyword, activeFilters),
    );
  }, [keywords, activeFilters]);

  const table = useReactTable({
    data: filteredKeywords,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: { rowSelection, sorting },
    enableRowSelection: true,
    getRowId: (row) => row.id!,
  });

  const selectedKeywords = table
    .getSelectedRowModel()
    .rows.map((r) => r.original);

  return (
    <div>
      <KeywordInfoDialog
        info={searchedKeyword}
        openModal={openModal}
        setOpenModal={setOpenModal}
      />
      <div className='flex items-center justify-between gap-4 border-b px-2 py-4'>
        <h1 className='text-xl font-semibold'>
          {selectedList?.name || 'No List Selected'}
        </h1>
        <div className='flex items-center justify-end gap-2'>
          <FilterDialog />
          <MoveKeywordsDialog keywords={selectedKeywords.map((k) => k.id)} />
          <BulkSearchDropdown
            buttons={[
              {
                label: 'Bulk Check All in Title',
                onClick: () =>
                  handleSearchOperatorCount(selectedKeywords, 'allintitle'),
                Icon: MdTitle,
              },
              {
                label: 'Bulk Check All in URL',
                onClick: () =>
                  handleSearchOperatorCount(selectedKeywords, 'allinurl'),
                Icon: Globe,
              },
            ]}
          />
          <DeleteListsDialog
            ids={selectedKeywords.map((k) => k.id!)}
            mode='keyword'
          />
        </div>
      </div>

      {isLoading ? (
        <DataTableSkeleton
          columnCount={4}
          rowCount={20}
          className='space-y-0'
          showViewOptions={false}
        />
      ) : (
        <>
          <Table className='w-full'>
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
                    searchKeywordInfoAction.execute({
                      primaryKeyword: row.original.keyword,
                      locationCode: row.original.locationCode,
                      searchType: 'score',
                      secondaryKeywords: [],
                    });
                  }}
                  className={cn(
                    'cursor-pointer transition-colors hover:bg-muted',
                    {
                      'bg-primary/10': selectedList?.id === row.original.id,
                    },
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <EmptyCard
            title='No keywords Found'
            description='Try changing the filters or add some keywords to the list'
            data={keywords}
            unStyled
          />
        </>
      )}
    </div>
  );
};

export default DatabaseKeywordsTable;

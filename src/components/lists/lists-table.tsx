import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  RowSelectionState,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import React, { useEffect, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';

import { useListsView } from '@/hooks/queries/lists';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { cn } from '@/lib/utils';

import { CreateListDialog } from './create-list-dialog';
import { DeleteListsDialog } from './delete-lists-dialog';
import { useListsColumn } from './lists-column';
import { EmptyCard } from '../common/empty-card';
import { DataTableSkeleton } from '../ui/data-table/data-table-skeleton';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

import { ListView } from '@/types/dao';

type Props = {
  selectedList: ListView | null;
  setSelectedList: (list: ListView | null) => void;
};

const ListsTable = ({ selectedList, setSelectedList }: Props) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery] = useDebounceValue(searchQuery, 500);
  const { data: lists, isLoading } = useListsView(debouncedSearchQuery);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns = useListsColumn();

  const table = useReactTable({
    data: lists || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: { rowSelection, sorting },
    enableRowSelection: true,
    getRowId: (row) => row.id!,
  });
  const selectedLists = table.getSelectedRowModel().rows.map((r) => r.original);

  useEffect(() => {
    if (!selectedList) {
      if (lists && lists.length) setSelectedList(lists[0]);
    } else {
      // * this would be checked in case the selected list is deleted
      const currentList = lists?.find((l) => l.id === selectedList.id);
      if (!currentList) setSelectedList(null);
    }
  }, [lists]);

  return (
    <div>
      <div className='flex w-full flex-col gap-2 border-b px-2 py-4'>
        <div className='relative col-span-full flex-1 space-y-0'>
          <Label className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
            Search
          </Label>
          <Input
            id='name'
            placeholder='Search by name or description'
            className='focus-visible:ring-0 focus-visible:ring-offset-0'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className='flex items-center justify-end gap-2'>
          <CreateListDialog mode='create' />
          <CreateListDialog mode='merge' lists={selectedLists} />
          <DeleteListsDialog
            ids={selectedLists.map((l) => l.id!)}
            mode='list'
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
                  onClick={() => setSelectedList(row.original)}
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
            title='No Lists Found'
            description='Try a different search or create a new list'
            data={lists}
            unStyled
          />
        </>
      )}
    </div>
  );
};

export default ListsTable;

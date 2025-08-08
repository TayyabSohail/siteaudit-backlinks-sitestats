'use client';

import { rankItem } from '@tanstack/match-sorter-utils'; // Optional: for better text filtering
import {
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState, // Alias to avoid naming conflict
  useReactTable,
} from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react'; // For sorting icons
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { NumberRangeColumnFilter } from './data-table-number-range-filter'; // Import number range filter
import { TextColumnFilter } from './data-table-text-filter'; // Import text filter

// Extend ColumnMeta to include filter component type
declare module '@tanstack/react-table' {
  interface FilterFns {
    // Add this interface if it doesn't exist globally
    fuzzyText: FilterFn<unknown>;
    inNumberRange: FilterFn<unknown>;
    equals: FilterFn<unknown>; // Add equals here
  }
   
  interface ColumnMeta<TData extends unknown, TValue> {
    filterVariant?: 'text' | 'range';
  }
}

// Custom filter function for number range
const inNumberRangeFilterFn: FilterFn<any> = (
  row,
  columnId,
  value,
  addMeta,
) => {
  const [min, max] = value as [number | undefined, number | undefined];
  const rowValue = row.getValue(columnId) as number | null | undefined;

  if (rowValue === null || rowValue === undefined) {
    return false; // Or true, depending on whether you want to include nulls/undefined
  }

  const numericRowValue = Number(rowValue); // Ensure it's a number

  const isMinOk = min === undefined || isNaN(min) || numericRowValue >= min;
  const isMaxOk = max === undefined || isNaN(max) || numericRowValue <= max;

  return isMinOk && isMaxOk;
};

// Optional: Fuzzy text filter using match-sorter
const fuzzyTextFilterFn: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value);

  // Store the itemRank info
  addMeta({
    itemRank,
  });

  // Return if the item should be filtered in/out
  return itemRank.passed;
};

// Custom equals filter (useful for boolean or exact string match)
const equalsFilterFn: FilterFn<any> = (row, columnId, value, addMeta) => {
  return row.getValue(columnId) === value;
};

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pageName: string;
  domain: string;
  // Re-add optional props for controlled state
  externalColumnFilters?: ColumnFiltersState;
  onExternalColumnFiltersChange?: React.Dispatch<
    React.SetStateAction<ColumnFiltersState>
  >;
  tableMeta?: any; // Allow passing arbitrary meta data
  showTableHeader?: boolean; // New prop
  showPaginationControls?: boolean; // New prop
}

export function DataTable<TData, TValue>({
  columns,
  data,
  pageName,
  domain,
  externalColumnFilters,
  onExternalColumnFiltersChange,
  showTableHeader = true, // Default to true
  showPaginationControls = true,
  tableMeta, // Add tableMeta to props destructuring
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  // Use internal state only if external state is not provided
  const [internalColumnFilters, setInternalColumnFilters] =
    useState<ColumnFiltersState>([]);

  // Determine which filter state and setter to use
  const columnFilters = externalColumnFilters ?? internalColumnFilters;
  const setColumnFilters =
    onExternalColumnFiltersChange ?? setInternalColumnFilters;

  const [pagination, setPagination] = useState({
    pageIndex: 0, // Initial page index
    pageSize: 50, // Set default page size to 50
  });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters, // Use the determined setter
    onPaginationChange: setPagination,
    filterFns: {
      // Define custom filter functions
      inNumberRange: inNumberRangeFilterFn,
      fuzzyText: fuzzyTextFilterFn,
      equals: equalsFilterFn, // Add equals filter
    },
    meta: tableMeta, // Pass tableMeta directly to useReactTable options
    state: {
      // Pass state variables
      sorting,
      columnFilters, // Use the derived state variable
      pagination,
    },
  });

  // Function to convert data to CSV
  const convertToCSV = (dataToConvert: TData[]) => {
    if (!dataToConvert || dataToConvert.length === 0) return '';

    const columnsToExport = table
      .getAllColumns()
      .filter(
        (col) =>
          col.getIsVisible() && col.id !== 'select' && col.id !== 'actions',
      );

    const header = columnsToExport.map((col) => col.id).join(',');
    const rows = dataToConvert.map((row) => {
      return columnsToExport
        .map((col) => {
          // @ts-ignore
          const cellValue = col.accessorFn
            ? col.accessorFn(row, 0)
            : row[col.id as keyof TData];
          let value =
            cellValue === null || cellValue === undefined
              ? ''
              : String(cellValue);
          if (
            value.includes(',') ||
            value.includes('"') ||
            value.includes('\n')
          ) {
            value = `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(',');
    });

    return [header, ...rows].join('\n');
  };

  // Function to trigger CSV download
  const handleExport = () => {
    const currentData = table
      .getFilteredRowModel()
      .rows.map((row) => row.original);
    const csvData = convertToCSV(currentData);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const date = new Date();
    const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}${date.getFullYear()}`;
    const filename = `${pageName}-${domain}-${formattedDate}.csv`;
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filterableColumns = table
    .getAllColumns()
    .filter((col) => col.getCanFilter());

  return (
    <div className='space-y-4'>
      <div className='flex max-w-fit flex-wrap items-end gap-x-4 gap-y-2 rounded-lg border p-4'>
        {filterableColumns.map((column) => (
          <div
            key={column.id}
            className='flex min-w-[150px] max-w-[200px] flex-col gap-1'
          >
            <label className='text-xs font-medium text-muted-foreground'>
              {typeof column.columnDef.header === 'string'
                ? column.columnDef.header
                : column.id}{' '}
            </label>
            {column.columnDef.meta?.filterVariant === 'range' ? (
              <NumberRangeColumnFilter column={column} />
            ) : column.columnDef.meta?.filterVariant === 'text' ? (
              <TextColumnFilter column={column} />
            ) : null}
          </div>
        ))}
        <Button
          variant='outline'
          size='sm'
          onClick={handleExport}
          className='ml-auto'
        >
          Export CSV
        </Button>
      </div>

      <div className='rounded-md border'>
        <Table>
          {showTableHeader && ( // Conditionally render header
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} colSpan={header.colSpan}>
                        {header.isPlaceholder ? null : (
                          <div
                            className={
                              header.column.getCanSort()
                                ? 'flex cursor-pointer select-none items-center'
                                : ''
                            }
                            onClick={header.column.getToggleSortingHandler()}
                            title={
                              header.column.getCanSort()
                                ? header.column.getNextSortingOrder() === 'asc'
                                  ? 'Sort ascending'
                                  : header.column.getNextSortingOrder() ===
                                      'desc'
                                    ? 'Sort descending'
                                    : 'Clear sort'
                                : undefined
                            }
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {{
                              asc: (
                                <ArrowUpDown className='ml-2 size-4 opacity-50' />
                              ),
                              desc: (
                                <ArrowUpDown className='ml-2 size-4 opacity-50' />
                              ),
                            }[header.column.getIsSorted() as string] ??
                              (header.column.getCanSort() ? (
                                <ArrowUpDown className='ml-2 size-4 opacity-30' />
                              ) : null)}
                          </div>
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
          )}
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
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
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between space-x-2 py-4'>
        <div className='flex-1 text-sm text-muted-foreground'>
          Showing{' '}
          {table.getState().pagination.pageIndex *
            table.getState().pagination.pageSize +
            1}{' '}
          -{' '}
          {Math.min(
            (table.getState().pagination.pageIndex + 1) *
              table.getState().pagination.pageSize,
            table.getFilteredRowModel().rows.length,
          )}{' '}
          of {table.getFilteredRowModel().rows.length} row(s).
        </div>
        {showPaginationControls && ( // Conditionally render pagination controls
          <div className='flex items-center space-x-6 lg:space-x-8'>
            <div className='flex items-center space-x-2'>
              <p className='text-sm font-medium'>Rows per page</p>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger className='h-8 w-[70px]'>
                  <SelectValue
                    placeholder={table.getState().pagination.pageSize}
                  />
                </SelectTrigger>
                <SelectContent side='top'>
                  {[10, 20, 30, 40, 50, 100].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='flex w-[100px] items-center justify-center text-sm font-medium'>
              Page {table.getState().pagination.pageIndex + 1} of{' '}
              {table.getPageCount()}
            </div>
            <div className='flex items-center space-x-2'>
              <Button
                variant='outline'
                className='hidden size-8 p-0 lg:flex'
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className='sr-only'>Go to first page</span>
                {'<<'}
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
              </Button>
              <Button
                variant='outline'
                className='hidden size-8 p-0 lg:flex'
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className='sr-only'>Go to last page</span>
                {'>>'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

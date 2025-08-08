'use client';

import {
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { CalendarIcon, ChevronDown } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { useLogs } from '@/hooks/queries/logs';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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

import { LogDialog } from './log-dialog';
import { getLogsColumns } from './logs-column';
import { Badge } from '../ui/badge';
import { DataTablePagination } from '../ui/data-table/data-table-pagination';

import type { LogRow } from '@/types/dao';

export function LogsTable() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [actionName, setActionName] = useState<string>('');
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [selectedLog, setSelectedLog] = useState<LogRow | null>(null);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: logsData, isLoading } = useLogs({
    startDate: startDate?.toISOString(),
    endDate: endDate?.toISOString(),
    actionName: actionName || undefined,
    status,
    page: pagination.pageIndex,
    pageSize: pagination.pageSize,
  });

  const logs = logsData?.data || [];
  const totalCount = logsData?.count || 0;

  const columns = getLogsColumns();

  const table = useReactTable({
    data: logs,
    columns,
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
    manualPagination: true,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleClearFilters = () => {
    setStartDate(undefined);
    setEndDate(undefined);
    setActionName('');
    setStatus(undefined);
    // Reset to first page when filters change
    setPagination({
      ...pagination,
      pageIndex: 0,
    });
  };

  const handleActionNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setActionName(e.target.value);
    // Reset to first page when filters change
    setPagination({
      ...pagination,
      pageIndex: 0,
    });
  };

  return (
    <div className='space-y-4'>
      <div className='flex flex-col gap-4 md:flex-row'>
        <div className='flex items-center gap-2'>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant='outline'
                className='w-[240px] justify-start text-left font-normal'
              >
                <CalendarIcon className='mr-2 h-4 w-4' />
                {startDate && endDate ? (
                  <>
                    {format(startDate, 'PPP')} - {format(endDate, 'PPP')}
                  </>
                ) : (
                  <span>Date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className='w-auto p-0' align='start'>
              <Calendar
                initialFocus
                mode='range'
                selected={{
                  from: startDate || undefined,
                  to: endDate || undefined,
                }}
                onSelect={(range) => {
                  setStartDate(range?.from);
                  setEndDate(range?.to);
                  // Reset to first page when filters change
                  setPagination({
                    ...pagination,
                    pageIndex: 0,
                  });
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>

        <Input
          placeholder='Search by action name'
          value={actionName}
          onChange={handleActionNameChange}
          className='w-[200px]'
        />

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            // Reset to first page when filters change
            setPagination({
              ...pagination,
              pageIndex: 0,
            });
          }}
        >
          <SelectTrigger className='w-[200px]'>
            <div className='flex items-center gap-2'>
              Status:
              <SelectValue placeholder='Filter by status' />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>
              <Badge variant='default'>All</Badge>
            </SelectItem>
            <SelectItem value='success'>
              <Badge variant='success'>Success</Badge>
            </SelectItem>
            <SelectItem value='error'>
              <Badge variant='destructive'>Error</Badge>
            </SelectItem>
          </SelectContent>
        </Select>

        <Button variant='outline' onClick={handleClearFilters}>
          Clear Filters
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='outline' className='ml-auto'>
              Columns <ChevronDown className='ml-2 h-4 w-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className='capitalize'
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} onClick={() => {}}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className='cursor-pointer hover:bg-muted/50'
                  onClick={() => setSelectedLog(row.original)}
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

      <DataTablePagination
        table={table}
        pageSizeOptions={[10, 20, 30, 50, 100]}
      />

      {selectedLog && (
        <LogDialog
          open={!!selectedLog}
          onOpenChange={() => setSelectedLog(null)}
          log={selectedLog}
        />
      )}
    </div>
  );
}

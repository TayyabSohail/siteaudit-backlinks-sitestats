'use client';

import React from 'react';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowUpDown, TrendingUp, TrendingDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export interface CompetitorData {
  domain: string;
  kw_intersections: number;
  total_keywords: number;
  traffic: number;
  traffic_cost: number;
  keyword_changes: {
    new: number;
    up: number;
    down: number;
    lost: number;
  };
}

export const columns: ColumnDef<CompetitorData>[] = [
  {
    accessorKey: 'domain',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Domain
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue('domain')}</div>,
  },
  {
    accessorKey: 'kw_intersections',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          KW Intersections
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = parseFloat(row.getValue('kw_intersections'));
      return <div className="text-right">{value.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'total_keywords',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Total Keywords
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = parseFloat(row.getValue('total_keywords'));
      return <div className="text-right">{value.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'traffic',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Traffic
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = parseFloat(row.getValue('traffic'));
      return <div className="text-right">{value.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'traffic_cost',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Est. Traffic Cost
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const value = parseFloat(row.getValue('traffic_cost'));
      return <div className="text-right">${value.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'keyword_changes',
    header: 'Keyword Changes',
    cell: ({ row }) => {
      const changes = row.getValue('keyword_changes') as CompetitorData['keyword_changes'];
      return (
        <div className="flex items-center gap-2">
          {changes.new > 0 && (
            <Badge variant="secondary" className="text-xs">
              +{changes.new}
            </Badge>
          )}
          {changes.up > 0 && (
            <Badge variant="outline" className="text-xs text-green-600">
              <TrendingUp className="mr-1 h-3 w-3" />
              {changes.up}
            </Badge>
          )}
          {changes.down > 0 && (
            <Badge variant="outline" className="text-xs text-red-600">
              <TrendingDown className="mr-1 h-3 w-3" />
              {changes.down}
            </Badge>
          )}
          {changes.lost > 0 && (
            <Badge variant="destructive" className="text-xs">
              -{changes.lost}
            </Badge>
          )}
        </div>
      );
    },
  },
];

interface CompetitorsTableProps {
  data: CompetitorData[];
}

export function CompetitorsTable({ data }: CompetitorsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
  });

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter domains..."
          value={(table.getColumn('domain')?.getFilterValue() as string) ?? ''}
          onChange={(event) =>
            table.getColumn('domain')?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          onClick={() => {
            // Export to CSV functionality
            const headers = ['Domain', 'KW Intersections', 'Total Keywords', 'Traffic', 'Est. Traffic Cost'];
            const rows = data.map(item => [
              item.domain,
              item.kw_intersections,
              item.total_keywords,
              item.traffic,
              item.traffic_cost
            ]);
            
            const csvContent = [
              headers.join(','),
              ...rows.map(row => row.join(','))
            ].join('\\n');
            
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'competitors.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }}
        >
          Export
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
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
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          Showing {table.getRowModel().rows.length} of{' '}
          {table.getFilteredRowModel().rows.length} competitor(s)
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
'use client';

import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table';
import React from 'react';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { useSerpAnalysisColumns } from './serp-analysis-columns';

type SerpAnalysisTableProps = {
  serpAnalysisData: SerpAnalysis[];
};
export function SerpAnalysisTable({
  serpAnalysisData,
}: SerpAnalysisTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const columns = useSerpAnalysisColumns();

  const table = useReactTable({
    data: serpAnalysisData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className='rounded-b-md border-t'>
      <Table>
        <TableHeader className='bg-neutral-50 dark:bg-neutral-900'>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className='text-center font-semibold'
                  style={{ width: header.column.getSize() }}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody className='bg-background'>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className='text-sm'
                  style={{ width: cell.column.getSize() }}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

import { Column } from '@tanstack/react-table';
import React from 'react';

import { Input } from '@/components/ui/input';

interface TextColumnFilterProps<TData, TValue> {
  column: Column<TData, TValue>;
}

export function TextColumnFilter<TData, TValue>({
  column,
}: TextColumnFilterProps<TData, TValue>) {
  const columnFilterValue = column.getFilterValue();

  return (
    <Input
      type='text'
      value={(columnFilterValue ?? '') as string}
      onChange={(e) => column.setFilterValue(e.target.value)}
      placeholder="Search..."
      className='h-8 w-full border-slate-200 px-2 py-1 text-xs' // Adjusted styling
      onClick={(e) => e.stopPropagation()} // Prevent sorting when clicking filter
    />
  );
}

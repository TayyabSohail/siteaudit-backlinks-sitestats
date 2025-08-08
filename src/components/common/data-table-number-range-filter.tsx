import { Column } from '@tanstack/react-table';
import React from 'react';

import { Input } from '@/components/ui/input';

interface NumberRangeColumnFilterProps<TData, TValue> {
  column: Column<TData, TValue>;
}

export function NumberRangeColumnFilter<TData, TValue>({
  column,
}: NumberRangeColumnFilterProps<TData, TValue>) {
  const columnFilterValue = column.getFilterValue() as
    | [number, number]
    | undefined;

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    column.setFilterValue((old: [number, number] | undefined) => [
      value ? parseInt(value, 10) : undefined,
      old?.[1],
    ]);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    column.setFilterValue((old: [number, number] | undefined) => [
      old?.[0],
      value ? parseInt(value, 10) : undefined,
    ]);
  };

  return (
    <div
      className='flex space-x-1'
      onClick={(e) => e.stopPropagation()} // Prevent sorting when clicking filter
    >
      <Input
        type='number'
        min={0} // Assuming non-negative numbers, adjust if needed
        value={columnFilterValue?.[0] ?? ''}
        onChange={handleMinChange}
        placeholder="Min"
        className='h-8 w-1/2 border-slate-200 px-2 py-1 text-xs'
      />
      <Input
        type='number'
        min={0} // Assuming non-negative numbers, adjust if needed
        value={columnFilterValue?.[1] ?? ''}
        onChange={handleMaxChange}
        placeholder="Max"
        className='h-8 w-1/2 border-slate-200 px-2 py-1 text-xs'
      />
    </div>
  );
}

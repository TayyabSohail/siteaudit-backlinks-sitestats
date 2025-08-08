'use client';
import type { Column } from '@tanstack/react-table';
import { RxCaretDown, RxCaretSort, RxCaretUp } from 'react-icons/rx';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils';

import { Button } from '../button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../dropdown-menu';

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
  tooltip?: string;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
  tooltip,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort() && !column.getCanHide()) {
    return tooltip ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn(className)}>{title}</div>
        </TooltipTrigger>
        <TooltipContent
          side='top'
          align='center'
          sideOffset={4}
          className='max-w-40 text-center text-xs font-normal'
        >
          {tooltip}
        </TooltipContent>
      </Tooltip>
    ) : (
      <div className={cn(className)}>{title}</div>
    );
  }

  if (!column.getCanSort()) {
    return tooltip ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn('text-center text-sm font-light', className)}>
            {title}
          </div>
        </TooltipTrigger>
        <TooltipContent
          side='top'
          align='center'
          sideOffset={4}
          className='max-w-40 text-center text-xs font-normal'
        >
          {tooltip}
        </TooltipContent>
      </Tooltip>
    ) : (
      <div className={cn('text-center text-sm font-light', className)}>
        {title}
      </div>
    );
  }

  return (
    <div
      className={cn('flex items-center gap-2', className)}
      style={{ width: `${column.getSize() * 0.8}px` }}
    >
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='sm' className='h-8 outline-none'>
                <span>{title}</span>
                {column.getIsSorted() === 'asc' ? (
                  <RxCaretUp className='h-4 w-4' />
                ) : column.getIsSorted() === 'desc' ? (
                  <RxCaretDown className='h-4 w-4' />
                ) : (
                  <RxCaretSort className='h-4 w-4' />
                )}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          {tooltip && (
            <TooltipContent
              side='top'
              align='center'
              sideOffset={4}
              className='max-w-40 text-center text-xs font-normal'
            >
              {tooltip}
            </TooltipContent>
          )}
        </Tooltip>
        <DropdownMenuContent align='start'>
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <RxCaretUp className='mr-2 h-3.5 w-3.5 text-muted-foreground/70' />
            Asc
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <RxCaretDown className='mr-2 h-3.5 w-3.5 text-muted-foreground/70' />
            Desc
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

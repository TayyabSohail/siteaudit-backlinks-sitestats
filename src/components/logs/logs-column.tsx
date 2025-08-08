import type { ColumnDef } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';

import { formatTimestamp } from '@/utils/date-functions';
import { formatCurrency } from '@/utils/number-functions';

import type { LogRow } from '@/types/dao';

export const getLogsColumns = (): ColumnDef<LogRow>[] => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => (
      <div className='font-mono text-xs'>{row.getValue('id')}</div>
    ),
  },
  {
    accessorKey: 'action_name',
    header: 'Action',
    cell: ({ row }) => <div>{row.getValue('action_name')}</div>,
  },
  {
    accessorKey: 'created_at',
    header: 'Timestamp',
    cell: ({ row }) => {
      const date = new Date(row.getValue('created_at'));
      return <div className='whitespace-nowrap'>{formatTimestamp(date)}</div>;
    },
  },
  {
    accessorKey: 'total_cost',
    header: 'Total Cost',
    cell: ({ getValue }) => {
      const cost = getValue<number | null>();
      return <div>{formatCurrency(cost ?? 0, 4) || 'Unknown'}</div>;
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const error = row.original.error;
      const hasError = error !== null && Object.keys(error || {}).length > 0;
      return (
        <Badge variant={hasError ? 'destructive' : 'success'}>
          {hasError ? 'Error' : 'Success'}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'input',
    header: 'Input',
    cell: ({ row }) => {
      const input = row.original.input;
      const hasInput = input !== null && Object.keys(input || {}).length > 0;
      if (!hasInput)
        return <div className='text-xs text-muted-foreground'>No input</div>;

      // Convert to string and truncate
      const inputStr = JSON.stringify(input);
      const truncated =
        inputStr.length > 50 ? `${inputStr.substring(0, 50)}...` : inputStr;

      return (
        <div className='max-w-[200px] truncate font-mono text-xs'>
          {truncated}
        </div>
      );
    },
  },
  {
    accessorKey: 'response',
    header: 'Response',
    cell: ({ row }) => {
      const response = row.original.response;
      const hasResponse =
        response !== null && Object.keys(response || {}).length > 0;
      if (!hasResponse)
        return <div className='text-xs text-muted-foreground'>No response</div>;

      // Convert to string and truncate
      const responseStr = JSON.stringify(response);
      const truncated =
        responseStr.length > 50
          ? `${responseStr.substring(0, 50)}...`
          : responseStr;

      return (
        <div className='max-w-[200px] truncate font-mono text-xs'>
          {truncated}
        </div>
      );
    },
  },
  {
    accessorKey: 'error',
    header: 'Error',
    cell: ({ row }) => {
      const error = row.original.error;
      const hasError = error !== null && Object.keys(error || {}).length > 0;
      if (!hasError)
        return <div className='text-xs text-muted-foreground'>No error</div>;

      // Convert to string and truncate
      const errorStr = JSON.stringify(error);
      const truncated =
        errorStr.length > 50 ? `${errorStr.substring(0, 50)}...` : errorStr;

      return (
        <div className='max-w-[200px] truncate font-mono text-xs'>
          {truncated}
        </div>
      );
    },
  },
];

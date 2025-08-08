'use client';

import { Copy } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';

import { formatDate } from '@/utils/date-functions';
import { formatCurrency } from '@/utils/number-functions';

import type { LogRow } from '@/types/dao';

interface LogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  log: LogRow | null;
}

export function LogDialog({ open, onOpenChange, log }: LogDialogProps) {
  if (!log) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const JsonSection = ({ title, data }: { title: string; data: unknown }) => {
    if (!data || Object.keys(data).length === 0) return null;

    const jsonString = JSON.stringify(data, null, 2);

    return (
      <div className='mt-4 w-full'>
        <div className='mb-2 flex items-center justify-between'>
          <h3 className='text-lg font-medium'>{title}</h3>
          <Button
            variant='outline'
            size='sm'
            onClick={() => copyToClipboard(jsonString)}
            className='h-8'
          >
            <Copy className='mr-2 h-3.5 w-3.5' />
            Copy
          </Button>
        </div>
        <div className='relative max-h-80 w-full max-w-full overflow-scroll rounded-md bg-muted p-4'>
          <pre className='whitespace-pre-wrap break-words font-mono text-sm'>
            {jsonString}
          </pre>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-[800px]'>
        <DialogHeader>
          <DialogTitle className='text-xl font-bold'>Log Details</DialogTitle>
        </DialogHeader>

        <div className='space-y-4'>
          {/* Basic Information */}
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div>
              <h3 className='text-sm font-medium text-muted-foreground'>ID</h3>
              <p className='mt-1 font-mono text-sm'>{log.id}</p>
            </div>

            <div>
              <h3 className='text-sm font-medium text-muted-foreground'>
                Action Name
              </h3>
              <p className='mt-1 text-sm'>{log.action_name}</p>
            </div>

            <div>
              <h3 className='text-sm font-medium text-muted-foreground'>
                Total Cost
              </h3>
              <p className='mt-1 text-sm'>
                {formatCurrency(log.total_cost, 4) || 'Unknown'}
              </p>
            </div>

            <div>
              <h3 className='text-sm font-medium text-muted-foreground'>
                Timestamp
              </h3>
              <p className='mt-1 text-sm'>{formatDate(log.created_at)}</p>
            </div>
          </div>

          <Separator />

          {/* JSON Fields */}
          <JsonSection title='Input' data={log.input} />
          <JsonSection title='Response' data={log.response} />
          <JsonSection title='Error' data={log.error} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

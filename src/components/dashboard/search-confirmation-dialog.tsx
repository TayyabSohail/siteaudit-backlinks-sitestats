'use client';

import { AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';

interface SearchConfirmationDialogProps {
  keyword: string | null;
  setKeyword: (keyword: string | null) => void;
  onConfirm: () => void;
}

export function SearchConfirmationDialog({
  keyword,
  onConfirm,
  setKeyword,
}: SearchConfirmationDialogProps) {
  return (
    <Dialog open={!!keyword} onOpenChange={() => setKeyword(null)}>
      <DialogContent className='max-w-[400px] p-0'>
        <div className='flex flex-col items-center space-y-4 p-6'>
          <div className='flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F4B860]'>
            <AlertCircle className='h-6 w-6 text-[#F4B860]' />
          </div>

          <h2 className='text-center text-xl text-muted-foreground'>
            Do you want to search this keyword?
          </h2>

          <strong className='text-center text-lg'>{keyword}</strong>
        </div>

        <DialogFooter className='flex flex-row gap-2 p-4'>
          <Button
            variant='outline'
            className='flex-1'
            onClick={() => setKeyword(null)}
          >
            Cancel
          </Button>
          <Button className='flex-1' variant='destructive' onClick={onConfirm}>
            Yes, do it!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

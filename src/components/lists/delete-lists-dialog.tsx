'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useState } from 'react';
import { toast } from 'sonner';

import { deleteKeywords } from '@/actions/keywords';
import { deleteLists } from '@/actions/lists';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { onError } from '@/lib/show-error-toast';
import { queryKeys } from '@/constants/query-keys';

type DeleteListsDialogProps = {
  ids: string[];
  mode: 'keyword' | 'list';
};
export function DeleteListsDialog({ ids, mode }: DeleteListsDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const deleteListsAction = useAction(deleteLists, {
    onSuccess: () => {
      toast.success('Lists deleted successfully');
      queryClient.invalidateQueries({ queryKey: queryKeys.keywordLists });
      setOpen(false);
    },
    onError,
  });
  const deleteKeywordsAction = useAction(deleteKeywords, {
    onSuccess: () => {
      toast.success('Keywords deleted successfully');
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordsTable] });
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordLists] });
      setOpen(false);
    },
    onError,
  });

  const onConfirm = () => {
    if (!ids.length) {
      toast.error(`Please select at least one ${mode}`);
      setOpen(false);
      return;
    }
    if (mode === 'keyword') deleteKeywordsAction.execute({ ids });
    else if (mode === 'list') deleteListsAction.execute({ ids });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='destructive' size='sm'>
          Delete {mode}s
          <Trash2 className='size-4' />
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='border-b pb-4'>
          <DialogTitle className='text-xl font-bold'>
            Delete {mode}s
          </DialogTitle>
        </DialogHeader>
        <div>
          <p className='py-4 text-sm text-muted-foreground'>
            {mode === 'list'
              ? 'This will delete all selected lists and their keywords. Are you sure you want to continue?'
              : 'This will delete the selected keywords. Are you sure you want to continue?'}
          </p>
        </div>
        <DialogFooter className='pt-4'>
          <Button
            type='button'
            variant='outline'
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            isLoading={
              deleteListsAction.isPending || deleteKeywordsAction.isPending
            }
            onClick={onConfirm}
            variant='destructive'
          >
            Delete {mode}s
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useAction } from 'next-safe-action/hooks';
import { useState } from 'react';
import { BiTransferAlt } from 'react-icons/bi';
import { toast } from 'sonner';

import { useLists } from '@/hooks/queries/lists';

import { moveKeywords } from '@/actions/keywords';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { onError } from '@/lib/show-error-toast';
import { queryKeys } from '@/constants/query-keys';

import { CreateListDialog } from './create-list-dialog';
import { Label } from '../ui/label';

interface MoveKeywordsDialogProps {
  keywords: string[];
}

export function MoveKeywordsDialog({ keywords }: MoveKeywordsDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedList, setSelectedList] = useState<string>('');
  const queryClient = useQueryClient();

  const { data: lists } = useLists();
  const addKeywordsAction = useAction(moveKeywords, {
    onSuccess: () => {
      toast.success('Keywords moved to another list successfully');
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordsTable] });
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordLists] });
      setSelectedList('');
      setOpen(false);
    },
    onError,
  });

  const handleMoveKeywords = (mode: 'move' | 'copy') => {
    if (!keywords.length) {
      toast.error('Please select at least one keyword');
      return;
    }
    addKeywordsAction.execute({
      ids: keywords,
      listId: selectedList,
      mode,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size='sm'
          variant='outline'
          className='w-full bg-input font-semibold sm:w-fit'
        >
          <BiTransferAlt />
          Move Keywords
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='border-b pb-4'>
          <DialogTitle className='text-xl font-bold'>
            Which list would you like to move the keywords to?
          </DialogTitle>
        </DialogHeader>
        <div className='flex flex-col gap-6'>
          {lists && lists.length > 0 && (
            <div className='relative'>
              <Label className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                Select List
              </Label>
              <Select value={selectedList} onValueChange={setSelectedList}>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Select list' />
                </SelectTrigger>
                <SelectContent>
                  {(lists || []).map((list) => (
                    <SelectItem key={list.id} value={list.id}>
                      {list.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <ul className='ml-4 list-disc text-sm text-muted-foreground'>
            <li>
              Select <strong>Move</strong> if you want to move the keywords to
              another list and delete them from the current list.
            </li>
            <li>
              Select <strong>Copy</strong> if you want to copy the keywords to
              another list and keep them in the current list.
            </li>
          </ul>

          <div className='flex items-center justify-between'>
            <CreateListDialog />
            <div className='flex items-center gap-2'>
              <Button
                size='sm'
                onClick={() => handleMoveKeywords('move')}
                disabled={!selectedList}
                isLoading={
                  addKeywordsAction.isPending &&
                  addKeywordsAction.input?.mode === 'move'
                }
              >
                Move
              </Button>
              <Button
                size='sm'
                onClick={() => handleMoveKeywords('copy')}
                disabled={!selectedList}
                isLoading={
                  addKeywordsAction.isPending &&
                  addKeywordsAction.input?.mode === 'copy'
                }
              >
                Copy
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

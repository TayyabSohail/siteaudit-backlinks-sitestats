'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useState } from 'react';
import { toast } from 'sonner';

import { useLists } from '@/hooks/queries/lists';

import { KeywordSummary } from '@/schemas/keyword-search/base-keyword';
import { addKeywordsToList } from '@/actions/keywords';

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

export type Keyword = {
  id: string;
  text: string;
  volume?: number;
  difficulty?: string;
};

interface SaveKeywordsDialogProps {
  keywords: KeywordSummary[];
}

export function SaveKeywordsDialog({ keywords }: SaveKeywordsDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedList, setSelectedList] = useState<string>('');
  const queryClient = useQueryClient();

  const { data: lists } = useLists();
  const addKeywordsAction = useAction(addKeywordsToList, {
    onSuccess: () => {
      toast.success('Keywords added to list successfully');
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordsTable] });
      setOpen(false);
    },
    onError,
  });

  const handleAddToList = () => {
    if (!keywords.length) {
      toast.error('Please select at least one keyword');
      return;
    }
    addKeywordsAction.execute({ keywords, list_id: selectedList });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='w-full bg-input font-semibold sm:w-fit'
        >
          <Save className='mr-2 h-4 w-4' />
          Save Keywords
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='border-b pb-4'>
          <DialogTitle className='text-xl font-bold'>
            Save Keywords to List
          </DialogTitle>
        </DialogHeader>
        <div className='flex flex-col gap-6'>
          {lists && lists.length > 0 ? (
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
          ) : (
            <p className='text-sm text-muted-foreground'>
              You have not created any lists yet. Create a list to save your
              keywords.
            </p>
          )}

          <div className='flex items-center justify-between'>
            <CreateListDialog />
            <Button
              onClick={handleAddToList}
              disabled={!selectedList}
              isLoading={addKeywordsAction.isPending}
            >
              Add to list
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

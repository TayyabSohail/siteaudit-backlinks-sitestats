'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  CreateListFormValues,
  createListSchema,
} from '@/schemas/database/lists';
import { createList, mergeLists } from '@/actions/lists';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { onError } from '@/lib/show-error-toast';
import { queryKeys } from '@/constants/query-keys';

import { ListView } from '@/types/dao';

type CreateListDialogProps = {
  mode?: 'create' | 'merge';
  lists?: ListView[];
};
export function CreateListDialog({
  mode = 'create',
  lists = [],
}: CreateListDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const isMerge = mode === 'merge';

  const form = useForm<CreateListFormValues>({
    resolver: zodResolver(createListSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const createListAction = useAction(createList, {
    onSuccess: () => {
      form.reset({ name: '', description: '' });
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordLists] });
      toast.success('List created successfully');
    },
    onError,
  });

  const mergeListsAction = useAction(mergeLists, {
    onSuccess: () => {
      form.reset({ name: '', description: '' });
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: [queryKeys.keywordLists] });
      toast.success('Lists merged successfully');
    },
    onError,
  });

  const onSubmit = (data: CreateListFormValues) => {
    if (mode === 'create') {
      createListAction.execute(data);
    } else if (mode === 'merge') {
      if (!lists.length) return toast.error('Please select at least one list');
      const listIds = lists.map((l) => l.id!);
      mergeListsAction.execute({
        listIds,
        ...data,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='outline' size='sm'>
          {isMerge ? (
            'Merge lists'
          ) : (
            <>
              <Plus className='size-4' />
              New list
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-md' hideOverlay={!isMerge}>
        <DialogHeader className='border-b pb-4'>
          <DialogTitle className='text-xl font-bold'>
            {isMerge ? 'Merge Lists' : 'Create New List'}
          </DialogTitle>
        </DialogHeader>
        {isMerge && (
          <div className=''>
            <p className='text-sm text-muted-foreground'>
              Would you like to merge these lists into a new list?
            </p>
            <ul className='ml-4 list-disc space-y-2 py-2 text-xs'>
              {lists.map((list) => (
                <li key={list.id}>{list.name}</li>
              ))}
            </ul>
            <p className='text-sm text-muted-foreground'>
              If so please name the new list and click merge
            </p>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem className='relative col-span-full flex-1 space-y-0'>
                  <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                    List Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      id='name'
                      placeholder='Enter list name'
                      className='focus-visible:ring-0 focus-visible:ring-offset-0'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem className='relative col-span-full flex-1 space-y-0'>
                  <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                    List Name
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      id='description'
                      placeholder='Enter list description (optional)'
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                  createListAction.isPending || mergeListsAction.isPending
                }
              >
                {isMerge ? 'Merge Lists' : 'Create List'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

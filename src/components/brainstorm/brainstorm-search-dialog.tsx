'use client';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { FaSearchengin } from 'react-icons/fa';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';

interface KeywordActionDialogProps {
  isOpen: boolean;
  onOpenChange: () => void;
  keyword: string | null;
  researchPath: string;
  difficultyPath: string;
}

export function BrainstormSearchDialog({
  isOpen,
  onOpenChange,
  keyword,
  researchPath,
  difficultyPath,
}: KeywordActionDialogProps) {
  if (!keyword) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <div className='flex flex-col items-center justify-center py-6'>
          <div className='mb-4 rounded-full bg-gray-200 p-4 dark:bg-gray-800'>
            <Search className='h-12 w-12 text-gray-400' />
          </div>
          <DialogTitle className='text-center text-3xl font-semibold'>
            {keyword}
          </DialogTitle>
          <DialogDescription className='text-center text-base text-gray-500'>
            search suggest keyword
          </DialogDescription>
        </div>

        <div className='border-t pt-4'>
          <p className='py-4 text-center text-lg text-gray-700'>
            Do you want to search this keyword? Click on the button according to
            your choice.
          </p>
        </div>

        <DialogFooter className='flex justify-center gap-2 sm:justify-center'>
          <Link href={researchPath} target='_blank'>
            <Button type='button' iconRight={Search}>
              Research
            </Button>
          </Link>
          <Link href={difficultyPath} target='_blank'>
            <Button iconRight={FaSearchengin} type='button'>
              Difficulty
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import { BarChart } from 'lucide-react';

import { KeywordSummary } from '@/schemas/keyword-search/base-keyword';

import { SaveKeywordsDialog } from '@/components/lists/save-keywords-dialog';
import { Button } from '@/components/ui/button';

import BulkSearchDropdown, { BulkCheckButton } from './bulk-search-dropdown';
import FilterDialog from './filter-dialog';

type KeywordsTableToolsProps = {
  bulkCheckButtons: BulkCheckButton[];
  onCompare: () => void;
  selectedItems?: KeywordSummary[];
};
export function KeywordsTableTools({
  bulkCheckButtons,
  onCompare,
  selectedItems = [],
}: KeywordsTableToolsProps) {
  return (
    <div className='grid w-full grid-cols-2 items-center justify-end gap-3 sm:flex'>
      <FilterDialog />

      <BulkSearchDropdown buttons={bulkCheckButtons} />

      <SaveKeywordsDialog keywords={selectedItems} />

      <Button
        variant='outline'
        size='sm'
        className='w-full bg-input font-semibold sm:w-fit'
        onClick={onCompare}
      >
        <BarChart className='h-4 w-4' />
        Compare
      </Button>
    </div>
  );
}

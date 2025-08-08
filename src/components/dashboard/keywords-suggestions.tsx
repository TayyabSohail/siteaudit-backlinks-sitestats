'use client';

import { useState } from 'react';

import { Skeleton } from '@/components/ui/skeleton';

import { SearchConfirmationDialog } from './search-confirmation-dialog';
type KeywordSuggestionsProps = {
  onConfirm: (keyword: string) => void;
  suggestions: string[];
};
export function KeywordSuggestions({
  onConfirm,
  suggestions,
}: KeywordSuggestionsProps) {
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);

  return (
    <div className='rounded-lg border bg-background p-4'>
      <SearchConfirmationDialog
        keyword={selectedKeyword}
        setKeyword={setSelectedKeyword}
        onConfirm={() => {
          if (!selectedKeyword) return;
          onConfirm(selectedKeyword);
          setSelectedKeyword(null);
        }}
      />
      <h3 className='mb-4 text-lg font-semibold text-muted-foreground'>
        Search Engine Keyword Suggestions
      </h3>
      <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
        {suggestions.slice(0, 8).map((suggestion, i) => (
          <button
            key={i}
            className='rounded-md bg-muted p-2 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/10'
            onClick={() => setSelectedKeyword(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

export function KeywordSuggestionsSkeleton() {
  return (
    <div className='mx-auto w-full rounded-lg border bg-background p-6 shadow-sm'>
      <Skeleton className='mb-4 h-7 w-full max-w-60 rounded-md bg-muted' />

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className='h-7 w-full rounded-md bg-muted' />
        ))}
      </div>
    </div>
  );
}

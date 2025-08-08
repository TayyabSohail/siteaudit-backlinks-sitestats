'use client';

import { useMemo } from 'react';

import { DeepDiveData } from '@/schemas/keyword-search/deep-dive';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils';
import {
  hasPurchaseIntent,
  isComparison,
  isLocal,
  isLongTail,
  isQuestion,
} from '@/utils/category-filter-utils';

// Define the filter categories and their detection patterns
const FILTER_CATEGORIES = {
  ALL: 'All Keywords',
  QUESTIONS: 'Questions',
  PURCHASE_INTENT: 'Purchase Intent',
  COMPARISON: 'Comparison',
  LOCAL: 'Local',
  LONG_TAIL: 'Long Tail',
};

// Define the tooltips for each category
const CATEGORY_TOOLTIPS = {
  [FILTER_CATEGORIES.ALL]: 'Show all keywords',
  [FILTER_CATEGORIES.QUESTIONS]:
    'Keywords that include phrases like what, how, why, where etc',
  [FILTER_CATEGORIES.PURCHASE_INTENT]:
    'Keywords that include phrases like buy, purchase, order etc',
  [FILTER_CATEGORIES.COMPARISON]:
    'Keywords that include phrases like vs, or, alternative to etc',
  [FILTER_CATEGORIES.LOCAL]:
    'Keywords that include phrases like near me, in my area etc',
  [FILTER_CATEGORIES.LONG_TAIL]: 'Keywords that are longer than 5 words',
};

export interface KeywordCategoryFiltersProps {
  keywords: DeepDiveData[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  className?: string;
}

export function KeywordCategoryFilters({
  keywords,
  activeCategory,
  onCategoryChange,
  className,
}: KeywordCategoryFiltersProps) {
  // Calculate counts for each category
  const categoryCounts = useMemo(() => {
    const counts = {
      [FILTER_CATEGORIES.ALL]: keywords.length,
      [FILTER_CATEGORIES.QUESTIONS]: 0,
      [FILTER_CATEGORIES.PURCHASE_INTENT]: 0,
      [FILTER_CATEGORIES.COMPARISON]: 0,
      [FILTER_CATEGORIES.LOCAL]: 0,
      [FILTER_CATEGORIES.LONG_TAIL]: 0,
    };
    keywords.forEach((item) => {
      const keyword = item.summary.keyword;
      if (isQuestion(keyword)) counts[FILTER_CATEGORIES.QUESTIONS]++;
      if (hasPurchaseIntent(keyword))
        counts[FILTER_CATEGORIES.PURCHASE_INTENT]++;
      if (isComparison(keyword)) counts[FILTER_CATEGORIES.COMPARISON]++;
      if (isLocal(keyword)) counts[FILTER_CATEGORIES.LOCAL]++;
      if (isLongTail(keyword)) counts[FILTER_CATEGORIES.LONG_TAIL]++;
    });
    return counts;
  }, [keywords]);

  return (
    <div className={cn('mb-4 flex flex-wrap gap-2 border-b pb-4', className)}>
      <TooltipProvider>
        {Object.values(FILTER_CATEGORIES).map((category) => (
          <Tooltip key={category}>
            <TooltipTrigger asChild>
              <button
                onClick={() => onCategoryChange(category)}
                className={cn(
                  'flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                  activeCategory === category
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80',
                )}
              >
                {category}
                <span
                  className={cn(
                    'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium',
                    activeCategory === category
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-background text-foreground',
                  )}
                >
                  {categoryCounts[category]}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent className='max-w-40 text-center text-xs font-normal'>
              <p>{CATEGORY_TOOLTIPS[category]}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </div>
  );
}

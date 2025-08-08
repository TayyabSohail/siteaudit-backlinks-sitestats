'use client';

import { type KeywordSummary } from '@/schemas/keyword-search/base-keyword';

import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

import { cn } from '@/lib/utils';
import { formatCurrency } from '@/utils/number-functions';

import { getScoreConfig } from '@/config/keyword';

type KeywordSummaryProps = {
  summary: KeywordSummary;
};
export function KeywordSummary({ summary }: KeywordSummaryProps) {
  return (
    <div className='rounded-lg border bg-background p-4'>
      <div className='w-full space-y-3'>
        <div className='flex w-full flex-col justify-between gap-2 md:flex-row md:items-center'>
          <h2 className='text-center text-lg font-semibold capitalize sm:text-left'>
            {summary?.keyword}
          </h2>
          {!!summary?.score && (
            <div className='flex items-center gap-2 whitespace-nowrap text-sm text-muted-foreground'>
              <span>Competition is {getScoreConfig(summary.score).text}</span>
              <span
                className={cn(
                  'rounded px-2 py-1 font-semibold',
                  getScoreConfig(summary.score).color,
                )}
              >
                {summary?.score.toFixed(0)}
              </span>
            </div>
          )}
        </div>
        {!!summary?.score && (
          <Progress
            value={summary?.score}
            className='h-2 w-full max-w-screen-sm'
            variant={getScoreConfig(summary.score).progressVariant}
          />
        )}
      </div>

      <div className='mt-4 grid grid-cols-2 justify-between gap-4 md:flex md:flex-row md:items-center md:justify-start md:gap-8'>
        <div>
          <span className='text-sm text-muted-foreground'>Volume</span>
          <p className='font-semibold'>{summary?.volume?.toLocaleString()}</p>
        </div>
        <div>
          <span className='text-sm text-muted-foreground'>CPC</span>
          {summary?.cpc && (
            <p className='font-semibold'>{formatCurrency(summary?.cpc, 2)}</p>
          )}
        </div>
        <div>
          <span className='text-sm text-muted-foreground'>PPC</span>
          {summary?.ppc && (
            <p className='font-semibold'>{summary?.ppc.toFixed(2)}</p>
          )}
        </div>
        <div>
          <span className='text-sm text-muted-foreground'>Location</span>
          <p className='font-semibold'>{summary?.location}</p>
        </div>
      </div>
    </div>
  );
}

export function KeywordSummarySkeleton() {
  return (
    <div className='rounded-lg border bg-background p-4'>
      <div className='w-full space-y-3'>
        <div className='flex w-full flex-col justify-between gap-2 md:flex-row md:items-center'>
          <Skeleton className='h-7 w-40' />
          <div className='flex items-center gap-2 whitespace-nowrap text-sm'>
            <Skeleton className='h-5 w-36' />
            <Skeleton className='h-7 w-12 rounded bg-red-100 px-2 py-1' />
          </div>
        </div>
        <Skeleton className='h-2 w-full max-w-screen-sm bg-red-700/50' />
      </div>

      <div className='mt-6 flex flex-col justify-between md:flex-row md:items-center'>
        <div className='flex gap-6'>
          <div>
            <Skeleton className='mb-1 h-4 w-16' />
            <Skeleton className='h-5 w-24' />
          </div>
          <div>
            <Skeleton className='mb-1 h-4 w-16' />
            <Skeleton className='h-5 w-16' />
          </div>
          <div>
            <Skeleton className='mb-1 h-4 w-16' />
            <Skeleton className='h-5 w-16' />
          </div>
          <div>
            <Skeleton className='mb-1 h-4 w-16' />
            <Skeleton className='h-5 w-16' />
          </div>
        </div>
      </div>
    </div>
  );
}

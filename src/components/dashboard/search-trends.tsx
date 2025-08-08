'use client';
import { Chart } from 'chart.js/auto';
import { useTheme } from 'next-themes';
import { useEffect, useRef } from 'react';

import { KeywordMonthlySearches } from '@/schemas/keyword-search/base-keyword';

import { Skeleton } from '@/components/ui/skeleton';

import { initializeChart } from '@/utils/chart';

type SearchTrendsProps = {
  monthlySearches: KeywordMonthlySearches[];
};

export function SearchTrends({ monthlySearches }: SearchTrendsProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  const { theme } = useTheme();

  // Effect to initialize/update chart when data or theme changes
  useEffect(() => {
    initializeChart(chartRef, chartInstance, monthlySearches, theme || 'light');
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [theme, monthlySearches]);

  return (
    <div className='rounded-lg border bg-background p-4'>
      <div className='h-[300px]'>
        {monthlySearches.length > 0 ? (
          <canvas ref={chartRef} />
        ) : (
          <div className='flex h-full items-center justify-center text-muted-foreground'>
            No search trend data available
          </div>
        )}
      </div>
    </div>
  );
}

export function SearchTrendsSkeleton() {
  return (
    <div className='rounded-lg border bg-background p-4'>
      <div className='mb-4'>
        <Skeleton className='h-7 w-64' />
      </div>
      <div className='flex h-[300px] flex-col justify-between'>
        <div className='flex flex-1 items-center justify-center'>
          <Skeleton className='h-[250px] w-full rounded-md' />
        </div>
        <div className='mt-2 flex justify-between'>
          {Array(12)
            .fill(0)
            .map((_, i) => (
              <Skeleton key={i} className='h-5 w-10' />
            ))}
        </div>
      </div>
    </div>
  );
}

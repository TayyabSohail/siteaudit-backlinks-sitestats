import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';

import { cn } from '@/lib/utils';

type Props = {
  data: SerpAnalysis;
};

const DomainHoverCard = ({ data }: Props) => {
  const value = data.da || 0;
  const ranges = [29, 59, Number.POSITIVE_INFINITY];
  const [first, second, third] = ranges;

  let variant: 'neutral' | 'safe' | 'warning' | 'danger' = 'neutral';
  if (value <= first) {
    variant = 'safe';
  } else if (value <= second) {
    variant = 'warning';
  } else if (value <= third) {
    variant = 'danger';
  } else {
    variant = 'neutral';
  }

  const variantStyles = {
    neutral: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    safe: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    warning:
      'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
  };

  return (
    <HoverCard>
      <HoverCardTrigger>
        <div
          className={cn(
            'flex flex-col items-center gap-1 rounded-md p-1 font-semibold',
            variantStyles[variant],
          )}
        >
          <Image src={data.favicon} alt={data.title} width={20} height={20} />
          <p className='text-xs'>{data.da || '-'}</p>
        </div>
      </HoverCardTrigger>
      <HoverCardContent className='flex max-w-60 flex-col items-start gap-1 p-2'>
        <p>{data.title}</p>
        <Link
          href={data.url}
          target='_blank'
          className='w-full truncate text-xs font-semibold transition-all hover:underline'
        >
          {data.url}
        </Link>
        <span className={cn('rounded-md p-1 text-xs', variantStyles[variant])}>
          DA: <strong>{value.toFixed(0)}</strong>
        </span>
      </HoverCardContent>
    </HoverCard>
  );
};

export default DomainHoverCard;

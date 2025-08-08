import React, { ReactNode } from 'react';
import { LuSearchX } from 'react-icons/lu';

import { Card, CardContent } from '@/components/ui/card';

import { cn } from '@/lib/utils';

interface EmptyCardProps {
  data?: Array<unknown> | null;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
  unStyled?: boolean;
}

export function EmptyCard({
  data,
  title,
  description,
  action,
  className,
  unStyled,
}: EmptyCardProps) {
  if (data && data?.length > 0) return null;
  return (
    <Card
      className={cn(
        'mx-auto w-full max-w-2xl',
        {
          'border-none bg-transparent shadow-none': unStyled,
        },
        className,
      )}
    >
      <CardContent className='flex flex-col items-center justify-center p-6 text-center'>
        <LuSearchX className='mb-4 h-12 w-12 text-neutral-500' />
        <h3 className='mb-2 text-lg font-semibold text-foreground/90'>
          {title}
        </h3>
        <p className='mb-4 max-w-xs text-sm text-foreground/50'>
          {description}
        </p>
        {action}
      </CardContent>
    </Card>
  );
}

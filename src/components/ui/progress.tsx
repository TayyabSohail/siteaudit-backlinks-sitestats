'use client';

import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as React from 'react';

import { cn } from '@/lib/utils';

export interface ProgressProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  variant?:
    | 'default'
    | 'info'
    | 'warning'
    | 'error'
    | 'success'
    | 'notice'
    | 'alert';
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(({ className, value, variant = 'default', ...props }, ref) => {
  // Define background and indicator classes based on variant
  const variantStyles = {
    default: {
      background: 'bg-secondary',
      indicator: 'bg-primary',
    },
    info: {
      background: 'bg-blue-100 dark:bg-blue-950',
      indicator: 'bg-blue-600 dark:bg-blue-500',
    },
    warning: {
      background: 'bg-amber-100 dark:bg-amber-950',
      indicator: 'bg-amber-500 dark:bg-amber-400',
    },
    error: {
      background: 'bg-red-100 dark:bg-red-950',
      indicator: 'bg-red-600 dark:bg-red-500',
    },
    success: {
      background: 'bg-green-100 dark:bg-green-950',
      indicator: 'bg-green-600 dark:bg-green-500',
    },
    alert: {
      background: 'bg-orange-100 dark:bg-orange-950',
      indicator: 'bg-orange-600 dark:bg-orange-500',
    },
    notice: {
      background: 'bg-lime-100 dark:bg-lime-950',
      indicator: 'bg-lime-600 dark:bg-lime-500',
    },
  };

  const { background, indicator } = variantStyles[variant];

  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        'relative h-4 w-full overflow-hidden rounded-full',
        background,
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn('h-full w-full flex-1 transition-all', indicator)}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
});
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };

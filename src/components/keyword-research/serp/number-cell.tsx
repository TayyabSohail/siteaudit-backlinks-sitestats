import type { CellContext } from '@tanstack/react-table';
import React from 'react';

import { cn } from '@/lib/utils';

// Define the available variants
type NumberCellVariant = 'neutral' | 'safe' | 'warning' | 'danger';

type NumberCellProps<T> = {
  cell: CellContext<T, unknown>;
  /**
   * Array of 3 numbers defining the boundaries between variants
   *
   * For higherIsBetter = true:
   * - First value: Minimum value for safe/green
   * - Second value: Minimum value for warning/yellow
   * - Third value: Minimum value for danger/red
   *
   * For higherIsBetter = false:
   * - First value: Maximum value for safe/green
   * - Second value: Maximum value for warning/yellow
   * - Third value: Maximum value for danger/red
   */
  ranges?: [number, number, number];
  /**
   * Default variant to use when value is outside ranges or ranges aren't provided
   */
  defaultVariant?: NumberCellVariant;
  /**
   * Determines how to interpret the ranges:
   * - true: Higher values are better (e.g., success rates)
   * - false: Lower values are better (e.g., error rates)
   * @default false
   */
  higherIsBetter?: boolean;
  /**
   * Formatter function to apply to the value
   */
  formatter?: (value: number) => React.ReactNode;
};

export function NumberCell<T>({
  cell,
  ranges,
  defaultVariant = 'neutral',
  higherIsBetter = false,
  formatter,
}: NumberCellProps<T>) {
  const { getValue } = cell;
  const value = getValue<number | undefined>();

  // If value is null or undefined, return N/A
  if (value === null || value === undefined) {
    return (
      <span className='flex w-full items-center justify-center text-muted-foreground dark:text-muted-foreground'>
        N/A
      </span>
    );
  }

  // Determine the variant based on the value, ranges, and interpretation
  let variant: NumberCellVariant = defaultVariant;

  if (ranges) {
    const [first, second, third] = ranges;

    if (higherIsBetter) {
      // Higher values are better (e.g., success rates)
      if (value >= first) {
        variant = 'safe';
      } else if (value >= second) {
        variant = 'warning';
      } else if (value >= third) {
        variant = 'danger';
      } else {
        variant = 'neutral';
      }
    } else {
      // Lower values are better (e.g., error rates)
      if (value <= first) {
        variant = 'safe';
      } else if (value <= second) {
        variant = 'warning';
      } else if (value <= third) {
        variant = 'danger';
      } else {
        variant = 'neutral';
      }
    }
  }

  // Define variant-specific styles
  const variantStyles = {
    neutral: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    safe: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    warning:
      'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
  };

  return (
    <span
      className={cn(
        'flex w-full items-center justify-center rounded px-2 py-1 text-center font-semibold',
        variantStyles[variant],
      )}
    >
      {formatter ? formatter(value) : value?.toLocaleString()}
    </span>
  );
}

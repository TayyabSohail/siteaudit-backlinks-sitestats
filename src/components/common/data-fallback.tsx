import { AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { showErrorToast } from '@/lib/show-error-toast';
import type { ActionMetatata } from '@/lib/store';
import { cn } from '@/lib/utils';

interface DataFallbackWrapperProps {
  /**
   * Metadata object containing the current state of an action or data fetch
   * - isLoading: Whether data is currently being loaded
   * - actionKey: Identifier for the current action (if applicable)
   * - error: Error object containing server or validation errors
   * - initialized: Whether the component has been initialized with data
   */
  metadata: ActionMetatata;

  /**
   * The content to render when data is successfully loaded
   * This will only be shown when:
   * - metadata.initialized is true
   * - metadata.error is null
   * - metadata.isLoading is false
   * - hasNoData is false
   */
  children: ReactNode;

  /**
   * Custom skeleton loader to display during loading state
   * If not provided, a default loading spinner will be shown
   */
  skeleton?: ReactNode;

  /**
   * Custom UI to display when no data is available (not initialized)
   * If not provided, a default message will be shown prompting the user to make a search
   */
  emptyState?: ReactNode;

  /**
   * Whether to automatically show toast notifications for errors
   * When true, errors in metadata will trigger toast notifications using showErrorToast
   * @default false
   */
  showToastOnError?: boolean;

  /**
   * Additional class names to apply to the wrapper element
   */
  className?: string;

  /**
   * Whether the API returned successfully but with no data
   * This is different from not being initialized - it means a search was performed
   * but no results were found
   * @default false
   */
  hasNoData?: boolean;

  /**
   * The name of the data being displayed (e.g., "keywords", "results", "trends")
   * Used to make error and empty state messages more specific
   * @default "data"
   */
  dataName?: string;

  /**
   * Custom UI to display when API returns successfully but with no data
   * If not provided, a default message will be shown indicating no results were found
   */
  noDataState?: ReactNode;
  /**
   * When true, the loader will be hidden
   */
  hideLoader?: boolean;
}

export function DataFallbackWrapper({
  metadata,
  children,
  skeleton,
  emptyState,
  showToastOnError = false,
  className,
  hasNoData = false,
  dataName = 'data',
  noDataState,
  hideLoader,
}: DataFallbackWrapperProps) {
  // Show error toast if needed
  if (metadata.error && showToastOnError) {
    showErrorToast(metadata.error);
  }
  // Not initialized state
  if (!metadata.initialized) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-lg border bg-background p-6 text-center',
          className,
        )}
      >
        <div className='flex flex-col items-center justify-center space-y-3'>
          <p className='text-lg font-semibold'>No {dataName} available</p>
          <p className='text-sm text-muted-foreground'>
            Please make a search to see results
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (metadata.error) {
    console.log('Error is ', metadata.error);
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border bg-white p-6 text-center shadow-sm dark:bg-gray-950',
          className,
        )}
      >
        <AlertCircle
          className='mb-4 h-10 w-10 text-destructive'
          aria-hidden='true'
        />

        <h4 className='text-lg font-semibold'>Error fetching {dataName}</h4>

        {metadata.error.serverError && (
          <p className='mt-2 text-sm text-gray-700 dark:text-gray-300 max-w-lg'>
            Exact cause: {metadata.error.serverError}
          </p>
        )}

        {metadata.error.validationErrors?.formErrors.length ? (
          <ul className='mt-2 list-inside list-disc text-sm text-gray-700 dark:text-gray-300'>
            {metadata.error.validationErrors.formErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        ) : null}

        <p className='mt-4 text-sm text-gray-500 dark:text-gray-400'>
          If the error persists, please{' '}
          <Link
            href='mailto:support@keywordsdigger.com'
            className='font-medium text-primary hover:underline'
          >
            contact support
          </Link>
        </p>
      </div>
    );
  }

  // Loading state
  if (metadata.isLoading && !hideLoader) {
    if (skeleton) {
      return <>{skeleton}</>;
    }

    return (
      <div
        className={cn(
          'flex h-32 items-center justify-center rounded-lg border bg-background p-4',
          className,
        )}
      >
        <div className='flex flex-col items-center space-y-2'>
          <Loader2 className='h-8 w-8 animate-spin text-primary' />
          <p className='text-sm text-muted-foreground'>Loading {dataName}...</p>
        </div>
      </div>
    );
  }

  // No data state (API returned successfully but with no data)
  if (hasNoData) {
    if (emptyState) return emptyState;
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-lg border bg-background p-6 text-center',
          className,
        )}
      >
        {noDataState || (
          <div className='flex flex-col items-center justify-center space-y-3'>
            <p className='text-lg font-semibold'>No {dataName} found</p>
            <p className='text-sm text-muted-foreground'>
              Try adjusting your search criteria or try a different query
            </p>
          </div>
        )}
      </div>
    );
  }

  // Default state - show children
  return <>{children}</>;
}

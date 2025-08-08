'use client';

import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

import Favicon from '@/components/common/favicon'; // Import Favicon

// Define the expected structure of items for this issue
// Based on DataForSEO OnPage Pages endpoint result items
interface MissingH1Item {
  url: string;
  meta?: {
    title?: string | null;
    // other meta fields if needed
  } | null;
  // Add other relevant fields from the API response if needed
}

export const missingH1Columns: ColumnDef<MissingH1Item>[] = [
  {
    accessorKey: 'url',
    header: 'URL & Title',
    cell: ({ row }) => {
      const item = row.original;
      const url = item.url;
      const title = item.meta?.title;
      let hostname = '';
      try {
        hostname = new URL(url.startsWith('http') ? url : `https://${url}`)
          .hostname;
      } catch (e) {
        /* Ignore invalid URLs for hostname extraction */
      }

      return (
        <div className='flex items-center space-x-2'>
          {hostname && (
            <Favicon
              src={`https://icons.duckduckgo.com/ip3/${hostname}.ico`}
              title={hostname}
              className='size-4 shrink-0'
            />
          )}
          <div className='flex flex-col'>
            <Link
              href={url}
              target='_blank'
              rel='noopener noreferrer'
              className='max-w-[400px] truncate font-medium text-blue-600 hover:underline dark:text-blue-400'
              title={url} // Show full URL on hover
            >
              {url}
            </Link>
            {title && (
              <span
                className='max-w-[400px] truncate text-xs text-muted-foreground'
                title={title}
              >
                {title}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  // Add other relevant columns if needed based on clicks.so or data structure
];

'use client';

import { ColumnDef } from '@tanstack/react-table';
import { AlertTriangle, CheckCircle } from 'lucide-react'; // Icons for type
import Link from 'next/link';

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
// Based on DataForSEO OnPage Issues endpoint structure
interface IssueItem {
  check_group?: string;
  check_code?: number;
  check_id?: string;
  issue_type?: string; // "error", "warning"
  title?: string;
  description?: string;
  affected_pages?: number;
  // Add other relevant fields
}

// --- Column Definitions for Summary View ---
export const siteAuditIssuesSummaryColumns: ColumnDef<IssueItem>[] = [
  {
    accessorKey: 'title',
    header: 'Error Name',
    cell: ({ row }) => {
      const type = row.original.issue_type?.toLowerCase();
      return (
        <div className='flex items-center space-x-2'>
          {type === 'error' ? (
            <AlertTriangle className='size-4 text-destructive' />
          ) : type === 'warning' ? (
            <AlertTriangle className='size-4 text-orange-500' />
          ) : (
            <CheckCircle className='size-4 text-green-600' /> // Assuming non-error/warning is 'passed'
          )}
          <span
            title={row.original.description ?? row.original.title ?? undefined}
          >
            {row.original.title || '-'}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'description',
    header: 'Error Description',
    cell: ({ row }) => (
      <span className='text-sm text-muted-foreground'>
        {row.original.description || '-'}
      </span>
    ),
  },
  {
    accessorKey: 'affected_pages',
    header: 'URLs Found',
    cell: ({ row, table }) => {
      // Add table to access meta
      const count = row.original.affected_pages;
      const issueId = row.original.check_id;
      // Assume taskId is passed via table meta options
      const taskId = (table.options.meta as { taskId?: string })?.taskId;
      // DEBUG LOG: Check the values being used for the link
      console.log('Cell Render:', {
        count,
        issueId,
        taskId,
        meta: table.options.meta,
      });

      // Only link if count > 0 and we have necessary IDs
      if (count != null && count > 0 && issueId && taskId) {
        return (
          <div className='text-right'>
            <Link
              href={`/site-audit/${taskId}/issue/${issueId}`}
              className='text-blue-600 hover:underline dark:text-blue-400'
            >
              {count.toLocaleString()}
            </Link>
          </div>
        );
      }

      // Otherwise, just display the count (or '-') without a link
      return (
        <div className='text-right'>
          {count != null ? count.toLocaleString() : '-'}
        </div>
      );
    },
    // Optional: Add sorting/filtering if needed for summary table
    // enableSorting: true,
    // meta: { filterVariant: 'range' },
    // filterFn: 'inNumberRange',
  },
];

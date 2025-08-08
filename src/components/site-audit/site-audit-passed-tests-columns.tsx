'use client';

import { ColumnDef } from '@tanstack/react-table';
import { CheckCircle } from 'lucide-react'; // Icon for passed tests

// --- Define Expected Structure (ASSUMPTION - Verify with actual API response) ---
// This assumes the 'issues' data might contain items representing passed checks,
// OR that we derive this list differently (e.g., from summary checks with count 0).
// Adjust the interface based on the actual data source used.
interface PassedTestItem {
  check_id?: string; // Identifier for the check
  title?: string; // Name of the check
  description?: string; // Description of what was checked
  // Add other relevant fields if needed
}

// --- Column Definitions for Passed Tests View ---
export const siteAuditPassedTestsColumns: ColumnDef<PassedTestItem>[] = [
  {
    accessorKey: 'title',
    header: 'Test Name',
    cell: ({ row }) => {
      return (
        <div className='flex items-center space-x-2'>
          <CheckCircle className='size-4 text-green-600' />
          <span
            title={row.original.description ?? row.original.title ?? undefined}
          >
            {row.original.title || row.original.check_id || '-'}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'description',
    header: 'Test Description',
    cell: ({ row }) => (
      <span className='text-sm text-muted-foreground'>
        {row.original.description || '-'}
      </span>
    ),
  },
  // Add a status column explicitly showing "Passed"
  {
    id: 'status',
    header: 'Status',
    cell: () => <span className='text-sm text-green-600'>Test Passed</span>,
  },
];

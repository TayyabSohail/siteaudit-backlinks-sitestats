'use client';

import React from 'react';

import { DataTable } from '@/components/common/data-table';

import { siteAuditPassedTestsColumns } from './site-audit-passed-tests-columns';

// Define type based on columns file
interface PassedTestItem {
  check_id?: string;
  title?: string;
  description?: string;
}

interface SiteAuditPassedTestsTableProps {
  // This data might need to be derived/filtered before being passed
  passedChecks: PassedTestItem[] | null;
  taskId: string;
  // domain: string; // If needed for export
}

export default function SiteAuditPassedTestsTable({
  passedChecks,
  taskId,
}: SiteAuditPassedTestsTableProps) {
  if (!passedChecks) {
    return (
      <p className='text-muted-foreground'>No passed checks data available.</p>
    );
  }

  // TODO: Update DataTable component to accept props like `showFilterBar`, `showExport`, `showPagination`
  // For this summary table, we likely want to disable these features.

  return (
    <DataTable
      columns={siteAuditPassedTestsColumns}
      data={passedChecks}
      pageName='SiteAudit-PassedTests' // Placeholder pageName
      domain={taskId} // Pass taskId as domain placeholder for now
      showTableHeader={false} // Hide the header row
      showPaginationControls={false} // Hide pagination buttons/selector
    />
  );
}

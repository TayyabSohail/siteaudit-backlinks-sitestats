'use client';

import React from 'react'; // Import useMemo

import { DataTable } from '@/components/common/data-table';

import { siteAuditIssuesSummaryColumns } from './site-audit-issues-summary-columns';

// Define type based on columns file
interface IssueItem {
  check_group?: string;
  check_code?: number;
  check_id?: string;
  issue_type?: string;
  title?: string;
  description?: string;
  affected_pages?: number;
}

interface SiteAuditIssuesSummaryTableProps {
  issues: IssueItem[] | null;
  taskId: string; // Needed for linking URLs
  // domain: string; // If needed for export filename consistency
}

export default function SiteAuditIssuesSummaryTable({
  issues,
  taskId,
}: SiteAuditIssuesSummaryTableProps) {
  if (!issues) {
    return <p className='text-muted-foreground'>No issues data available.</p>;
  }

  // Prepare columns with taskId added to meta for link generation
  // Use useMemo to prevent recalculating on every render
  // NOTE: We don't need to add taskId to column meta here,
  // we pass it via tableMeta prop to DataTable instead.
  // const columnsWithTaskId = useMemo(
  //   () =>
  //     siteAuditIssuesSummaryColumns.map((col) => ({
  //       ...col,
  //       // Ensure meta exists before spreading and adding taskId
  //       meta: { ...(col.meta || {}), taskId },
  //     })),
  //   [taskId],
  // ); // Dependency array includes taskId

  return (
    <DataTable
      columns={siteAuditIssuesSummaryColumns} // Use original columns
      data={issues}
      pageName='SiteAudit-IssuesSummary' // Placeholder pageName
      domain={taskId} // Pass taskId as domain placeholder for now
      showTableHeader={false} // Hide the header row
      // showPaginationControls={true} // Keep pagination (default is true)
      tableMeta={{ taskId: taskId }} // Pass taskId via tableMeta prop
    />
  );
}

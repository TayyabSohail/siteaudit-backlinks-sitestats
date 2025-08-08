'use client'; // Need client hooks for navigation state

import { useParams, usePathname } from 'next/navigation';
import React from 'react';

// Import icons for tabs if desired, e.g., from lucide-react
// import { ListChecks, FileText, AlertTriangle, DatabaseZap } from 'lucide-react';

interface SiteAuditResultsLayoutProps {
  children: React.ReactNode;
}

export default function SiteAuditResultsLayout({
  children,
}: SiteAuditResultsLayoutProps) {
  const params = useParams<{ taskId: string }>();
  const pathname = usePathname();
  const taskId = params.taskId;

  // Tab navigation removed

  // TODO: Fetch basic task info (like target) to display in layout?
  // const { data: taskInfo, isLoading, error } = useQuery(...)

  return (
    <div className='container mx-auto py-8'>
      {/* Optional: Add breadcrumbs or task target display here */}
      {/* <p className="text-sm text-muted-foreground mb-2">Audit Results for Task ID: {taskId}</p> */}

      {/* Tab navigation removed */}

      {/* Render the active results page */}
      <div>{children}</div>
    </div>
  );
}

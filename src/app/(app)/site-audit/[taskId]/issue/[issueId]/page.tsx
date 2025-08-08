'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { getAuditResults } from '@/actions/site-audit';

import { DataTable } from '@/components/common/data-table';
import { EmptyCard } from '@/components/common/empty-card';
import Loader from '@/components/common/loader';

import { AuditPageItem, issueTypeMap } from '@/constants/site-audit-issues';
import { AuditResultDAO } from '@/types/dao'; // Import the DAO type

// Removed local AuditPageItem interface - now imported

interface AuditResults {
  all_pages?: { data?: [{ items?: AuditPageItem[] }] };
  [key: string]: unknown; // Use unknown for better type safety
}

export default function IssueDetailPage() {
  const { taskId, issueId } = useParams();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<AuditPageItem[]>([]);
  const [hasDataButEmpty, setHasDataButEmpty] = useState(false);
  // Removed: issueDetails is now fetched inside useEffect or derived from issueTypeMap

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await getAuditResults({ auditTaskId: taskId as string });

      if (result?.data?.results && issueId) {
        const issueConfig = issueTypeMap[issueId as keyof typeof issueTypeMap];
        if (!issueConfig) {
          console.error(`No issue config found for issueId: ${issueId}`);
          setItems([]);
          setLoading(false);
          return;
        }

        const dataKey = issueConfig.dataKey; // e.g., 'pages_no_description', 'resources_no_image_alt'
        // Use AuditResultDAO which includes pages_by_resource type
        const results = result.data.results as AuditResultDAO & AuditResults; // Use both types for now
        let extractedItems: AuditPageItem[] = [];
        const pagesByResourceData =
          (results.pages_by_resource as { data?: Record<string, any> })?.data ??
          {}; // Cast to be more specific

        // Ensure results and dataKey are valid before proceeding
        if (results && dataKey) {
          // Special handling for issues where the summary key doesn't match the data field
          if ((issueId === 'is_https' || issueId === 'is_http') && results.is_https_results) {
            // --- is_https/is_http specific logic ---
            // Use the is_https_results data which contains HTTP pages
            const httpPagesData = results.is_https_results;
            if (Array.isArray(httpPagesData)) {
              extractedItems = httpPagesData.map(item => {
                // Handle both string URLs and objects with url property
                if (typeof item === 'string') {
                  return { url: item } as AuditPageItem;
                }
                return item as AuditPageItem;
              });
            } else {
              extractedItems = [];
            }
            // --- End is_https/is_http specific logic ---
          } else if (issueId === 'low_readability_rate' && results.low_readability_results) {
            // Map low_readability_rate to low_readability_results
            const readabilityData = results.low_readability_results;
            if (Array.isArray(readabilityData)) {
              extractedItems = readabilityData;
            } else {
              extractedItems = [];
            }
          } else if (issueId === 'has_render_blocking_resources' && results.has_render_blocking_resources_results) {
            // Map has_render_blocking_resources to has_render_blocking_resources_results
            const renderBlockingData = results.has_render_blocking_resources_results;
            if (Array.isArray(renderBlockingData)) {
              extractedItems = renderBlockingData;
            } else {
              extractedItems = [];
            }
          } else if (issueId === 'no_image_title' && results.resources_no_image_title_results) {
            // Map no_image_title to resources_no_image_title_results
            const imageTitleData = results.resources_no_image_title_results;
            if (Array.isArray(imageTitleData)) {
              extractedItems = imageTitleData;
            } else {
              extractedItems = [];
            }
          } else if (issueId === 'is_redirect' && results.is_redirect_results) {
            // Map is_redirect to is_redirect_results
            const redirectData = results.is_redirect_results;
            if (Array.isArray(redirectData)) {
              extractedItems = redirectData;
            } else {
              extractedItems = [];
            }
          } else if (issueId === 'has_html_doctype' && results.has_html_doctype_results) {
            // Map has_html_doctype to has_html_doctype_results
            const doctypeData = results.has_html_doctype_results;
            if (Array.isArray(doctypeData)) {
              extractedItems = doctypeData;
            } else {
              extractedItems = [];
            }
          // Removed special no_image_alt handling - now uses generic logic
          } else if (dataKey in results) {
            // --- Generic logic for other issues ---
            const issueData = results[dataKey] as 
              | AuditPageItem[] // Direct array format
              | { urls?: string[] } // Sandeep's format: {urls: [...]}
              | {
                  data?:
                    | { items?: AuditPageItem[] }
                    | [{ items?: AuditPageItem[] }];
                };

            // Check if issueData has urls array (Sandeep's format)
            // First ensure issueData is an object before using 'in' operator
            if (issueData && typeof issueData === 'object' && !Array.isArray(issueData) && 
                'urls' in issueData && Array.isArray((issueData as any).urls)) {
              // Convert URLs array to AuditPageItem array
              extractedItems = (issueData as { urls: string[] }).urls.map(url => ({
                url: url
              } as AuditPageItem));
            } else if (Array.isArray(issueData)) {
              // Direct array format - edge function stores items directly
              extractedItems = issueData;
            } else if (
              Array.isArray(issueData?.data) &&
              issueData.data.length > 0 &&
              Array.isArray(issueData.data[0]?.items)
            ) {
              // Handles structure like {"data": [{"items": [...]}]} e.g., pages_no_description
              extractedItems = issueData.data[0].items;
            } else if (
              typeof issueData?.data === 'object' &&
              !Array.isArray(issueData?.data) &&
              issueData?.data !== null &&
              Array.isArray(
                (issueData.data as { items?: AuditPageItem[] }).items,
              )
            ) {
              // Handles structure like {"data": {"items": [...]}} e.g., resources_broken (before linkage)
              extractedItems =
                (issueData.data as { items?: AuditPageItem[] }).items ?? [];
            } else {
              console.warn(
                `Unexpected data structure for dataKey: ${String(dataKey)}`,
              );
              extractedItems = [];
            }
            // --- End Generic logic ---
          } else {
            console.warn(
              `Data key "${String(dataKey)}" not found in results for issueId: ${issueId}`,
            );
            extractedItems = [];
          }
        } else {
          console.warn(`Results or dataKey is invalid for issueId: ${issueId}`);
          extractedItems = [];
        }

        setItems(extractedItems);
      } else {
        console.warn(
          `No results or issueId found. TaskId: ${taskId}, IssueId: ${issueId}`,
        );
        setItems([]);
      }

      setLoading(false);
    };

    fetchData();
  }, [taskId, issueId]); // Removed issueDetails from dependency array as it's derived inside

  if (loading) {
    return <Loader />;
  }

  if (!items.length) {
    if (hasDataButEmpty && issueId === 'canonical') {
      return (
        <EmptyCard
          title='Detailed Data Not Available'
          description='This audit found 18 pages with canonical links, but detailed page-level data is not available. The count is shown in the summary overview.'
        />
      );
    }
    return (
      <EmptyCard
        title='No Results Found'
        description='There are no items matching this issue.'
      />
    );
  }

  return (
    <div className='p-4'>
      <h1 className='mb-4 text-xl font-semibold'>
        {issueTypeMap[issueId as string]?.title}
      </h1>
      <DataTable
        columns={issueTypeMap[issueId as string]?.columns ?? []}
        data={items}
        pageName={`Issue: ${issueTypeMap[issueId as string]?.title}`}
        domain='Site Audit'
      />
    </div>
  );
}

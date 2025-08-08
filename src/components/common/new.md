Data Mapping for Site Audit Issues

1. Create new file: src/constants/site-audit-issues.ts

import { ColumnDef } from '@tanstack/react-table';

export const issueTypeMap = {
// Page Issues
pages_title_too_short: {
title: 'Pages with Title Too Short',
description: 'Pages where the title tag is too short to be effective',
dataKey: 'pages_title_too_short',
columns: [
{
accessorKey: 'url',
header: 'URL',
cell: ({ row }) => <a href={row.original.url} target="_blank" rel="noopener noreferrer">{row.original.url}</a>
},
{
accessorKey: 'title_length',
header: 'Title Length',
}
]
},
pages_title_too_long: {
title: 'Pages with Title Too Long',
description: 'Pages where the title tag exceeds recommended length',
dataKey: 'pages_title_too_long',
columns: [/* similar structure */]
},
pages_low_content_rate: {
title: 'Low Content Rate Pages',
description: 'Pages with insufficient content-to-HTML ratio',
dataKey: 'pages_low_content_rate',
columns: [/* similar structure */]
},
pages_low_character_count: {
title: 'Low Character Count Pages',
description: 'Pages with insufficient text content',
dataKey: 'pages_low_character_count',
columns: [/* similar structure */]
},
pages_no_h1_tag: {
title: 'Pages Missing H1 Tag',
description: 'Pages that lack a primary heading (H1)',
dataKey: 'pages_no_h1_tag',
columns: [/* similar structure */]
},
pages_is_broken: {
title: 'Broken Pages',
description: 'Pages that return errors when accessed',
dataKey: 'pages_is_broken',
columns: [/* similar structure */]
},
pages_is_4xx_code: {
title: '4XX Error Pages',
description: 'Pages returning client error status codes',
dataKey: 'pages_is_4xx_code',
columns: [/* similar structure */]
},
pages_is_5xx_code: {
title: '5XX Error Pages',
description: 'Pages returning server error status codes',
dataKey: 'pages_is_5xx_code',
columns: [/* similar structure */]
},
pages_is_orphan_page: {
title: 'Orphaned Pages',
description: 'Pages with no internal links pointing to them',
dataKey: 'pages_is_orphan_page',
columns: [/* similar structure */]
},
pages_redirect_chain: {
title: 'Redirect Chains',
description: 'Pages with multiple redirects before reaching final destination',
dataKey: 'pages_redirect_chain',
columns: [/* similar structure */]
},
pages_has_links_to_redirects: {
title: 'Links to Redirects',
description: 'Pages containing links that redirect',
dataKey: 'pages_has_links_to_redirects',
columns: [/* similar structure */]
},
pages_https_to_http_links: {
title: 'HTTPS to HTTP Links',
description: 'Secure pages linking to non-secure resources',
dataKey: 'pages_https_to_http_links',
columns: [/* similar structure */]
},
pages_duplicate_meta_tags: {
title: 'Duplicate Meta Tags',
description: 'Pages with duplicate meta descriptions or titles',
dataKey: 'pages_duplicate_meta_tags',
columns: [/* similar structure */]
},

// Resource Issues
resources_no_image_alt: {
title: 'Images Missing Alt Text',
description: 'Image resources lacking alternative text',
dataKey: 'resources_no_image_alt',
columns: [/* similar structure */]
},
resources_broken: {
title: 'Broken Resources',
description: 'Resources that cannot be accessed',
dataKey: 'resources_broken',
columns: [/* similar structure */]
},

// Special Cases
is_https: {
title: 'Non-HTTPS Pages',
description: 'Pages not served over HTTPS',
dataKey: 'all_pages',
columns: [
{
accessorKey: 'url',
header: 'URL',
cell: ({ row }) => <a href={row.original.url} target="_blank" rel="noopener noreferrer">{row.original.url}</a>
}
]
}
};

export function getIssueDetails(issueId: string) {
return issueTypeMap[issueId as keyof typeof issueTypeMap];
}

export function getColumnDefs(issueId: string): ColumnDef<any>[] {
return issueTypeMap[issueId as keyof typeof issueTypeMap]?.columns || [];
}

2. Update file: src/app/(app)/site-audit/[taskId]/issue/[issueId]/page.tsx

// Add this import at the top
import { issueTypeMap } from '@/constants/site-audit-issues';

// Then update the useEffect hook to use the mapping:
useEffect(() => {
const fetchData = async () => {
setLoading(true);
const result = await getAuditResults({ auditTaskId: taskId as string });

    if (result?.data?.results && issueId) {
      const issueConfig = issueTypeMap[issueId as keyof typeof issueTypeMap];
      if (!issueConfig) {
        setItems([]);
        setLoading(false);
        return;
      }

      const dataKey = issueConfig.dataKey;
      const results = result.data.results as AuditResults;
      let extractedItems: AuditPageItem[] = [];

      if (dataKey === 'all_pages' && issueId === 'is_https') {
        const allPagesData = results.all_pages;
        const allPagesItems = allPagesData?.data?.[0]?.items ?? [];
        extractedItems = allPagesItems.filter(
          (item) => item.checks && item.checks.is_https === false,
        );
      } else {
        const issueData = results[dataKey] as {
          data?: { items?: AuditPageItem[] };
        };
        extractedItems = issueData?.data?.items ?? [];
      }

      setItems(extractedItems);
    } else {
      setItems([]);
    }

    setLoading(false);

};

fetchData();
}, [taskId, issueId]);

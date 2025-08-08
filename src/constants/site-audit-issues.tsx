import { ColumnDef } from '@tanstack/react-table';
import React from 'react'; // Needed for JSX

import { isHttpsColumns } from '@/components/site-audit/issue-columns/is_https-columns';
import { missingH1Columns } from '@/components/site-audit/issue-columns/missing-h1-columns';
import { titleTooShortColumns } from '@/components/site-audit/issue-columns/title-too-short-columns';

import { AuditResultDAO } from '@/types/dao';

// Basic interface for items within the audit results JSON
// Define properties based on usage in columns below
export interface AuditPageItem {
  url: string;
  title_length?: number;
  content_rate?: number;
  character_count?: number;
  status_code?: number;
  redirect_count?: number;
  links_to_redirects_count?: number;
  https_to_http_links_count?: number;
  duplicate_type?: string;
  resource_url?: string;
  checks?: {
    // Added based on the logic in page.tsx
    is_https?: boolean;
    canonical?: boolean;
  };
  // Add other potential properties as needed
  [key: string]: unknown; // Use unknown instead of any for better type safety
}

// Define a type for the mapping value
export interface IssueDetailMapping {
  dataKey: keyof AuditResultDAO | 'all_pages'; // Allow 'all_pages' specifically for is_https
  title: string;
  description: string;
  columns: ColumnDef<AuditPageItem, any>[];
}

// Default URL column definition
const urlColumn: ColumnDef<AuditPageItem, any> = {
  accessorKey: 'url',
  header: 'URL',
  cell: (
    { row }: { row: { original: AuditPageItem } }, // Explicitly type row
  ) => (
    <a href={row.original.url} target='_blank' rel='noopener noreferrer'>
      {row.original.url}
    </a>
  ),
};

// Define the mapping from issueId (check_id) to details
export const issueTypeMap: Record<string, IssueDetailMapping> = {
  // Page Issues
  title_too_short: {
    // Key changed from pages_title_too_short
    title: 'Pages with Title Too Short',
    description: 'Pages where the title tag is too short to be effective',
    dataKey: 'pages_title_too_short',
    columns: titleTooShortColumns as ColumnDef<AuditPageItem, any>[], // Cast to expected type
  },
  title_too_long: {
    // Key changed from pages_title_too_long
    title: 'Pages with Title Too Long',
    description: 'Pages where the title tag exceeds recommended length',
    dataKey: 'pages_title_too_long',
    columns: [
      urlColumn,
      { accessorKey: 'title_length', header: 'Title Length' },
    ],
  },
  no_description: {
    // Added missing entry
    title: 'Pages Missing Description',
    description: 'Pages that lack a meta description.',
    dataKey: 'pages_no_description_results', // Fixed to use _results column
    columns: [
      urlColumn,
      { 
        accessorKey: 'meta.description', 
        header: 'Current Description',
        cell: ({ row }: { row: { original: AuditPageItem } }) => {
          const description = (row.original as any)?.meta?.description;
          return (
            <span className="text-sm text-muted-foreground">
              {description ? `"${description}"` : 'No description found'}
            </span>
          );
        }
      }
    ],
  },
  low_content_rate: {
    // Key changed from pages_low_content_rate
    title: 'Low Content Rate Pages',
    description: 'Pages with insufficient content-to-HTML ratio',
    dataKey: 'pages_low_content_rate',
    columns: [
      urlColumn,
      { accessorKey: 'content_rate', header: 'Content Rate' },
    ],
  },
  low_character_count: {
    // Key changed from pages_low_character_count
    title: 'Low Character Count Pages',
    description: 'Pages with insufficient text content',
    dataKey: 'low_character_count_results', // Fixed to use _results column
    columns: [
      urlColumn,
      { 
        accessorKey: 'size', 
        header: 'Character Count',
        cell: ({ row }: { row: { original: AuditPageItem } }) => {
          // Try different possible fields for character count
          const size = (row.original as any).size || 
                      (row.original as any).encoded_size || 
                      (row.original as any).total_dom_size ||
                      (row.original as any).checks?.character_count;
          return size !== null && size !== undefined ? size.toLocaleString() : 'N/A';
        }
      },
    ],
  },
  no_h1_tag: {
    // Key changed from pages_no_h1_tag
    title: 'Pages Missing H1 Tag',
    description: 'Pages that lack a primary heading (H1)',
    dataKey: 'pages_no_h1_tag',
    columns: missingH1Columns as ColumnDef<AuditPageItem, any>[], // Cast to expected type
  },
  is_broken: {
    // Key changed from pages_is_broken
    title: 'Broken Pages',
    description: 'Pages that return errors when accessed',
    dataKey: 'pages_is_broken',
    columns: [urlColumn, { accessorKey: 'status_code', header: 'Status Code' }],
  },
  is_4xx_code: {
    // Key changed from pages_is_4xx_code
    title: '4XX Error Pages',
    description: 'Pages returning client error status codes',
    dataKey: 'pages_is_4xx_code',
    columns: [urlColumn, { accessorKey: 'status_code', header: 'Status Code' }],
  },
  is_5xx_code: {
    // Key changed from pages_is_5xx_code
    title: '5XX Error Pages',
    description: 'Pages returning server error status codes',
    dataKey: 'pages_is_5xx_code',
    columns: [urlColumn, { accessorKey: 'status_code', header: 'Status Code' }],
  },
  is_orphan_page: {
    // Key changed from pages_is_orphan_page
    title: 'Orphaned Pages',
    description: 'Pages with no internal links pointing to them',
    dataKey: 'pages_is_orphan_page',
    columns: [urlColumn],
  },
  redirect_chain: {
    // Key changed from pages_redirect_chain
    title: 'Redirect Chains',
    description:
      'Pages with multiple redirects before reaching final destination',
    dataKey: 'pages_redirect_chain',
    columns: [
      urlColumn,
      { accessorKey: 'redirect_count', header: 'Redirect Count' },
    ],
  },
  has_links_to_redirects: {
    // Key changed from pages_has_links_to_redirects
    title: 'Links to Redirects',
    description: 'Pages containing links that redirect',
    dataKey: 'pages_has_links_to_redirects',
    columns: [
      urlColumn,
      { accessorKey: 'links_to_redirects_count', header: 'Redirect Links' },
    ],
  },
  https_to_http_links: {
    // Key changed from pages_https_to_http_links
    title: 'HTTPS to HTTP Links',
    description: 'Secure pages linking to non-secure resources',
    dataKey: 'pages_https_to_http_links',
    columns: [
      urlColumn,
      { accessorKey: 'https_to_http_links_count', header: 'Insecure Links' },
    ],
  },
  duplicate_meta_tags: {
    // Key changed from pages_duplicate_meta_tags
    title: 'Duplicate Meta Tags',
    description: 'Pages with duplicate meta descriptions or titles',
    dataKey: 'pages_duplicate_meta_tags',
    columns: [
      urlColumn,
      { accessorKey: 'duplicate_type', header: 'Duplicate Type' },
    ],
  },
  canonical: {
    title: 'Canonical Issues',
    description: 'Pages with canonical link elements',
    dataKey: 'canonical_results', // Updated to use the new stored data
    columns: [
      urlColumn,
      {
        accessorKey: 'canonical_url',
        header: 'Canonical URL',
        cell: ({ row }: { row: { original: AuditPageItem } }) => (
          <a href={row.original.canonical_url as string} target='_blank' rel='noopener noreferrer'>
            {row.original.canonical_url as string}
          </a>
        ),
      },
    ],
  },
  has_html_doctype: {
    title: 'Pages Missing HTML Doctype',
    description: 'Pages that are missing the HTML doctype declaration',
    dataKey: 'has_html_doctype_results',
    columns: [urlColumn],
  },
  no_doctype: {
    title: 'Pages Missing Doctype',
    description: 'Pages missing HTML doctype declaration',
    dataKey: 'no_doctype_results',
    columns: [urlColumn],
  },
  high_loading_time: {
    title: 'High Loading Time',
    description: 'Pages with slow loading performance',
    dataKey: 'high_loading_time_results',
    columns: [urlColumn],
  },
  high_waiting_time: {
    title: 'High Waiting Time',
    description: 'Pages with slow server response time (TTFB)',
    dataKey: 'high_waiting_time_results',
    columns: [urlColumn],
  },
  has_render_blocking_resources: {
    title: 'Render Blocking Resources',
    description: 'Pages with resources that block rendering',
    dataKey: 'has_render_blocking_resources_results',
    columns: [urlColumn],
  },

  // Resource Issues
  no_image_alt: {
    // Key changed from resources_no_image_alt
    title: 'Images Missing Alt Text',
    description: 'Image resources lacking alternative text',
    dataKey: 'resources_no_image_alt_results', // Fixed to match database column
    columns: [
      {
        accessorKey: 'page_url',
        header: 'Page URL',
        cell: ({ row }: { row: { original: any } }) => {
          const url = row.original.page_url || row.original.url;
          if (!url) return 'Unknown';
          return (
            <a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline text-sm">
              {url}
            </a>
          );
        },
      },
      {
        accessorKey: 'images',
        header: 'Images Missing Alt Text',
        cell: ({ row }: { row: { original: any } }) => {
          const images = row.original.images;
          const pageUrl = row.original.page_url || row.original.url;
          
          // If no images array but we have the page URL, show message about images on this page
          if (!images || images.length === 0) {
            return (
              <div className="text-xs text-gray-500">
                Images on this page are missing alt text attributes
              </div>
            );
          }
          
          // Handle both array of strings (old format) and array of objects (new format)
          const imageItems = typeof images[0] === 'string' 
            ? images.map((url: string) => ({ url, alt: null }))
            : images;
          
          // Get the domain from the page URL for proper image URLs
          const domain = pageUrl ? new URL(pageUrl).origin : '';
          
          return (
            <div className="text-xs space-y-2">
              {imageItems.slice(0, 3).map((img: any, i: number) => {
                // Ensure image URL is absolute
                const imageUrl = img.url?.startsWith('http') 
                  ? img.url 
                  : img.url?.startsWith('/') 
                    ? `${domain}${img.url}`
                    : `${domain}/${img.url}`;
                
                const imageName = img.url?.split('/').pop()?.split('?')[0] || 'image';
                
                return (
                  <div key={i} className="border-l-2 border-red-500 pl-2">
                    <div className="truncate max-w-md">
                      <a 
                        href={imageUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="hover:underline text-blue-600"
                        title={imageUrl}
                      >
                        {imageName}
                      </a>
                    </div>
                    <div className="text-gray-500">
                      Alt: <span className="text-red-600 font-semibold">MISSING</span>
                      {img.size && <span className="ml-2">({(img.size / 1024).toFixed(1)} KB)</span>}
                    </div>
                  </div>
                );
              })}
              {imageItems.length > 3 && (
                <div className="text-gray-600">...and {imageItems.length - 3} more images</div>
              )}
            </div>
          );
        },
      },
    ],
  },
  no_image_title: {
    title: 'Images Missing Title',
    description: 'Image resources lacking title attribute',
    dataKey: 'resources_no_image_title_results', // Fixed to match database column
    columns: [
      {
        accessorKey: 'page_url',
        header: 'Page URL',
        cell: ({ row }: { row: { original: any } }) => {
          const url = row.original.page_url || row.original.url;
          if (!url) return 'Unknown';
          return (
            <a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline text-sm">
              {url}
            </a>
          );
        },
      },
      {
        accessorKey: 'images',
        header: 'Images Missing Title',
        cell: ({ row }: { row: { original: any } }) => {
          const images = row.original.images;
          if (!images || images.length === 0) return 'No images';
          
          // Handle both array of strings (old format) and array of objects (new format)
          const imageItems = typeof images[0] === 'string' 
            ? images.map((url: string) => ({ url, title: null }))
            : images;
          
          // No special handling for notes anymore - we have real image data
          
          return (
            <div className="text-xs space-y-2">
              {imageItems.slice(0, 3).map((img: any, i: number) => (
                <div key={i} className="border-l-2 border-orange-500 pl-2">
                  <div className="truncate max-w-md">
                    <a href={img.url} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-600">
                      {img.url.split('/').pop() || 'image'}
                    </a>
                  </div>
                  <div className="text-gray-500">
                    Title: <span className="text-orange-600 font-semibold">MISSING</span>
                    {img.size && <span className="ml-2">({(img.size / 1024).toFixed(1)} KB)</span>}
                  </div>
                </div>
              ))}
              {imageItems.length > 3 && (
                <div className="text-gray-600">...and {imageItems.length - 3} more images</div>
              )}
            </div>
          );
        },
      },
    ],
  },
  resource_broken: {
    // Key changed from resources_broken (assuming singular based on error)
    title: 'Broken Resources',
    description: 'Resources that cannot be accessed',
    dataKey: 'resources_broken',
    columns: [
      urlColumn,
      { accessorKey: 'resource_url', header: 'Resource URL' },
      { accessorKey: 'status_code', header: 'Status Code' },
    ],
  },

  // Special Cases
  // is_https shows pages that have HTTPS (not the issue pages)
  is_https: {
    title: 'HTTPS Pages',
    description: 'Pages correctly served over secure HTTPS protocol',
    dataKey: 'is_https_results', // This actually contains HTTP pages due to edge function logic
    columns: isHttpsColumns as ColumnDef<AuditPageItem, any>[], // Cast to expected type
  },
  // is_http shows the problematic HTTP pages
  is_http: {
    title: 'HTTP Pages (Non-Secure)',
    description: 'Pages using insecure HTTP protocol - should be served over HTTPS',
    dataKey: 'is_https_results',
    columns: isHttpsColumns as ColumnDef<AuditPageItem, any>[],
  },
  // Add is_www and other common checks that might be referenced
  is_www: {
    title: 'WWW Redirect Issues',
    description: 'Pages with www/non-www redirect issues',
    dataKey: 'is_www_results',
    columns: [urlColumn],
  },
  no_encoding: {
    title: 'Missing Character Encoding',
    description: 'Pages without proper character encoding declaration',
    dataKey: 'no_encoding_results',
    columns: [urlColumn],
  },
  no_favicon: {
    title: 'Missing Favicon',
    description: 'Site is missing a favicon',
    dataKey: 'no_favicon_results',
    columns: [urlColumn],
  },
  low_readability_rate: {
    title: 'Low Readability Rate',
    description: 'Pages with poor readability scores',
    dataKey: 'low_readability_results',
    columns: [
      urlColumn,
      { 
        accessorKey: 'readability_score', 
        header: 'Score',
        cell: ({ row }: { row: { original: AuditPageItem } }) => {
          // Try different possible locations for readability score
          const score = (row.original as any)?.checks?.flesch_kincaid_readability_index ||
                       (row.original as any)?.readability_score ||
                       (row.original as any)?.flesch_score ||
                       (row.original as any)?.onpage_score;
          return score !== null && score !== undefined ? Number(score).toFixed(1) : 'N/A';
        }
      },
    ],
  },
  
  // New issue types for Clicks.so parity
  lorem_ipsum: {
    title: 'Lorem Ipsum Content',
    description: 'Pages containing placeholder Lorem Ipsum text',
    dataKey: 'lorem_ipsum_results',
    columns: [urlColumn],
  },
  low_readability: {
    title: 'Low Readability Score',
    description: 'Pages with difficult-to-read content (Flesch-Kincaid < 15)',
    dataKey: 'low_readability_results',
    columns: [
      urlColumn,
      { accessorKey: 'flesch_kincaid_readability_index', header: 'Readability Score' },
    ],
  },
  flesch_kincaid_readability: {
    title: 'Poor Readability (Flesch-Kincaid)',
    description: 'Pages with very low Flesch-Kincaid readability scores',
    dataKey: 'flesch_kincaid_readability_results',
    columns: [
      urlColumn,
      { accessorKey: 'flesch_kincaid_readability_index', header: 'Score' },
    ],
  },
  irrelevant_title: {
    title: 'Irrelevant Title Tags',
    description: 'Pages with title tags that don\'t match content',
    dataKey: 'irrelevant_title_results',
    columns: [urlColumn],
  },
  irrelevant_description: {
    title: 'Irrelevant Meta Descriptions',
    description: 'Pages with meta descriptions that don\'t match content',
    dataKey: 'irrelevant_description_results',
    columns: [urlColumn],
  },
  
  // Additional positive checks that might appear
  seo_friendly_url: {
    title: 'Non-SEO-Friendly URLs',
    description: 'Pages with URLs that are not optimized for SEO',
    dataKey: 'seo_friendly_url_results',
    columns: [urlColumn],
  },
  meta_charset_consistency: {
    title: 'Consistent Meta Charset',
    description: 'Pages with consistent character encoding (positive check)',
    dataKey: 'meta_charset_consistency_results',
    columns: [urlColumn],
  },
  
  // Additional issues that might be missing
  deprecated_html_tags: {
    title: 'Deprecated HTML Tags',
    description: 'Pages using outdated HTML tags',
    dataKey: 'deprecated_html_tags_results',
    columns: [urlColumn],
  },
  large_page_size: {
    title: 'Large Page Size',
    description: 'Pages with excessive file size',
    dataKey: 'large_page_size_results',
    columns: [
      urlColumn,
      { accessorKey: 'size', header: 'Page Size' },
    ],
  },
  small_page_size: {
    title: 'Small Page Size', 
    description: 'Pages with very small file size',
    dataKey: 'small_page_size_results',
    columns: [
      urlColumn,
      { accessorKey: 'size', header: 'Page Size' },
    ],
  },
  
  // SEO-friendly URL sub-checks
  seo_friendly_url_keywords_check: {
    title: 'SEO-Unfriendly URLs (Keywords)',
    description: 'URLs missing relevant keywords',
    dataKey: 'seo_friendly_url_keywords_check_results',
    columns: [urlColumn],
  },
  seo_friendly_url_characters_check: {
    title: 'SEO-Unfriendly URLs (Characters)',
    description: 'URLs with problematic characters',
    dataKey: 'seo_friendly_url_characters_check_results',
    columns: [urlColumn],
  },
  seo_friendly_url_dynamic_check: {
    title: 'SEO-Unfriendly URLs (Dynamic)',
    description: 'URLs with dynamic parameters',
    dataKey: 'seo_friendly_url_dynamic_check_results',
    columns: [urlColumn],
  },
  seo_friendly_url_relative_length_check: {
    title: 'SEO-Unfriendly URLs (Length)',
    description: 'URLs that are too long',
    dataKey: 'seo_friendly_url_relative_length_check_results',
    columns: [urlColumn],
  },
  
  // Additional positive checks
  is_redirect: {
    title: 'Redirect Pages',
    description: 'Pages that redirect to another URL',
    dataKey: 'is_redirect_results',
    columns: [
      urlColumn,
      { accessorKey: 'redirect_url', header: 'Redirects To' },
    ],
  },
  no_content_encoding: {
    title: 'No Content Encoding',
    description: 'Pages without compression/encoding',
    dataKey: 'no_content_encoding_results',
    columns: [urlColumn],
  },
};

// Helper function to get details safely
export function getIssueDetails(issueId: string): IssueDetailMapping | null {
  // Ensure issueId is treated as a key of the map
  const key = issueId as keyof typeof issueTypeMap;
  return issueTypeMap[key] || null;
}

// Helper function to get column definitions safely
export function getColumnDefs(
  issueId: string,
): ColumnDef<AuditPageItem, any>[] {
  const details = getIssueDetails(issueId);
  return details ? details.columns : [];
}

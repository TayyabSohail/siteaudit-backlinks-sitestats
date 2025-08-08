'use client';

import { ArrowLeft, CheckCircle, AlertTriangle, XCircle, Info, HelpCircle, ChevronRight, FileSearch } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';

import { getAuditResults } from '@/actions/site-audit';

import Favicon from '@/components/common/favicon';
import Loader from '@/components/common/loader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// --- Type Definitions ---

interface PageMetricsChecks {
  is_broken?: number;
  is_redirect?: number;
  is_4xx_code?: number;
  is_5xx_code?: number;
  https_to_http_links?: number;
  title_too_long?: number;
  title_too_short?: number;
  no_description?: number;
  no_h1_tag?: number;
  duplicate_title?: number;
  duplicate_description?: number;
  low_character_count?: number;
  no_image_alt?: number;
  redirect_loop?: number;
  canonical_to_broken?: number;
  recursive_canonical?: number; // Added
  is_http?: number; // Added
  links_relation_conflict?: number; // Added
  canonical_to_redirect?: number; // Added
  canonical_chain?: number; // Added
  duplicate_content?: number; // Added
  broken_resources?: number; // Added
  large_page_size?: number; // Added
  is_orphan_page?: number; // Added
  no_doctype?: number; // Added
  high_content_rate?: number; // Added
  high_character_count?: number; // Added
  low_readability_rate?: number; // Added
  deprecated_html_tags?: number; // Added
  lorem_ipsum?: number; // Added
  frame?: number; // Added
  flash?: number; // Added
  no_image_title?: number; // Added
  irrelevant_description?: number; // Added
  irrelevant_meta_keywords?: number; // Added
  irrelevant_title?: number; // Added
  no_content_encoding?: number; // Added
  high_waiting_time?: number; // Added
  has_links_to_redirects?: number; // Added
  has_meta_refresh_redirect?: number; // Added
  has_render_blocking_resources?: number; // Added
  is_link_relation_conflict?: number; // Added
  // Add ALL other relevant checks based on DataForSEO documentation
  [key: string]: number | undefined | null | boolean;
}

interface DomainInfoChecks {
  sitemap?: boolean;
  robots_txt?: boolean;
  start_page_deny_flag?: boolean;
  ssl?: boolean;
  http2?: boolean;
  test_canonicalization?: boolean;
  test_www_redirect?: boolean;
  test_hidden_server_signature?: boolean;
  test_page_not_found?: boolean;
  test_directory_browsing?: boolean;
  test_https_redirect?: boolean;
}

// Type for the actual data object within summary.data[0]
interface AuditSummaryData {
  crawl_progress?: string;
  crawl_status?: {
    pages_crawled?: number;
  };
  domain_info?: {
    total_pages?: number;
    checks?: DomainInfoChecks;
  };
  page_metrics?: {
    onpage_score?: number;
    checks?: PageMetricsChecks;
  };
}

// Type for the structure stored in the 'summary' JSONB column
interface SummaryColumnData {
  status: 'success' | 'failed';
  timestamp: string;
  error: string | null;
  data: AuditSummaryData[] | null; // Data is an array containing one object
}

// Type for the full row fetched from the database
type FullAuditResult = {
  id: string;
  user_id: string;
  data_for_seo_task_id: string; // This matches the database column name
  target: string;
  target_url: string;
  crawl_limit: number | null;
  status: string | null;
  created_at: string;
  updated_at: string | null;
  summary: SummaryColumnData | null; // Use the refined type
  // Add other JSONB columns as needed, following the { status, timestamp, error, data } pattern
  [key: string]: any;
};

interface IssueItem {
  check_id?: string;
  title?: string;
  description?: string;
  affected_pages?: number;
  issue_type?: string;
}

// --- Helper Functions ---

const safeNumber = (value: any): number => {
  const num = Number(value);
  return isNaN(num) ? 0 : num;
};

// CLICKS.SO FILTERED calculation functions - only count the 5 displayed issue types
const calculateTotalErrors = (
  checks: PageMetricsChecks | undefined,
): number => {
  if (!checks) return 0;
  // Only count is_http as error (matches Clicks.so)
  return safeNumber(checks.is_http);
};

const calculateTotalWarnings = (
  checks: PageMetricsChecks | undefined,
): number => {
  if (!checks) return 0;
  // Only count the 4 warning types that Clicks.so shows
  return (
    safeNumber(checks.no_image_alt) +
    safeNumber(checks.no_description) +
    safeNumber(checks.low_character_count) +
    safeNumber(checks.low_readability_rate)
  );
};

// --- Check Mappings ---
const checkMappings: Record<
  string,
  { title: string; description: string; type?: 'error' | 'warning' }
> = {
  is_broken: {
    title: 'Broken links',
    description: 'Page has links to broken pages',
    type: 'error',
  },
  is_4xx_code: {
    title: '4xx status code',
    description: 'Page returns a 4xx client error status code',
    type: 'error',
  },
  is_5xx_code: {
    title: '5xx status code',
    description: 'Page returns a 5xx server error status code',
    type: 'error',
  },
  https_to_http_links: {
    title: 'HTTPS page links to HTTP page',
    description:
      'Page with secure HTTPS protocol links to pages with unsecure HTTP protocol',
    type: 'error',
  },
  redirect_loop: {
    title: 'Redirect loop',
    description:
      'Page has a redirect chain that starts and ends at the same URL',
    type: 'error',
  },
  canonical_to_broken: {
    title: 'Canonical to broken',
    description: 'Page with the canonical link element points to a 404 page',
    type: 'error',
  },
  recursive_canonical: {
    title: 'Recursive canonical',
    description:
      'Page contains rel="canonical" tag to another page, which in turn, refers back to the initial page',
    type: 'error',
  },
  is_http: {
    title: 'HTTP Pages (Non-Secure)',
    description: 'Pages using insecure HTTP protocol - should use HTTPS',
    type: 'error',
  },
  duplicate_title: {
    title: 'Duplicate title',
    description: 'Page has duplicate title tags',
    type: 'warning',
  },
  duplicate_description: {
    title: 'Duplicate description',
    description: 'Page has duplicate description tags',
    type: 'warning',
  },
  low_character_count: {
    title: 'Low character count',
    description: 'Page has less than 1024 characters',
    type: 'warning',
  },
  title_too_long: {
    title: 'Title too long',
    description: 'Title tag of a page exceeds 65 characters',
    type: 'warning',
  },
  no_description: {
    title: 'No description',
    description: 'Page has an empty description tag',
    type: 'warning',
  },
  no_image_alt: {
    title: 'No image alt',
    description: 'Page has images without alt tags',
    type: 'warning',
  },
  title_too_short: {
    title: 'Title too short',
    description: 'Title tag of a page is shorter than 30 characters',
    type: 'warning',
  },
  no_h1_tag: {
    title: 'No H1 tag',
    description: 'Page has an empty or missing H1 tag',
    type: 'warning',
  },
  is_redirect: {
    title: 'Is Redirect',
    description: 'Page is a redirect (3xx status code)',
    type: 'warning',
  },
  links_relation_conflict: {
    title: 'Links relation conflict',
    description:
      'Page has a mix of both follow and nofollow incoming internal links',
    type: 'warning',
  },
  canonical_to_redirect: {
    title: 'Canonical to redirect',
    description:
      'Page with a canonical link element points to a page that redirects elsewhere',
    type: 'warning',
  },
  canonical_chain: {
    title: 'Canonical chain',
    description:
      'Page with canonical pointing to a page that has a canonical pointing elsewhere',
    type: 'warning',
  },
  duplicate_content: {
    title: 'Duplicate content',
    description: 'Page has duplicate content',
    type: 'warning',
  },
  broken_resources: {
    title: 'Broken resources',
    description: 'Page contains broken resources',
    type: 'warning',
  },
  large_page_size: {
    title: 'Large page size',
    description: 'The size of a page exceeds threshold',
    type: 'warning',
  },
  is_orphan_page: {
    title: 'Is orphan page',
    description: 'Page has no internal links pointing to it',
    type: 'warning',
  },
  no_doctype: {
    title: 'No doctype',
    description: 'Page has no doctype declaration',
    type: 'warning',
  },
  high_content_rate: {
    title: 'High content rate',
    description: 'Page plaintext size to page size ratio is too high',
    type: 'warning',
  },
  high_character_count: {
    title: 'High character count',
    description: 'Page has high character count',
    type: 'warning',
  },
  low_readability_rate: {
    title: 'Low readability rate',
    description: 'Page scored low on readability test',
    type: 'warning',
  },
  deprecated_html_tags: {
    title: 'Deprecated HTML tags',
    description: 'Page has deprecated HTML tags',
    type: 'warning',
  },
  lorem_ipsum: {
    title: 'Lorem ipsum',
    description: "Page has 'Lorem ipsum' placeholder text",
    type: 'warning',
  },
  frame: {
    title: 'Frameset',
    description: 'Page uses frames',
    type: 'warning',
  },
  flash: {
    title: 'Flash content',
    description: 'Page uses Flash',
    type: 'warning',
  },
  no_image_title: {
    title: 'No Image Title',
    description: 'Page has images without title tags',
    type: 'warning',
  },
  irrelevant_description: {
    title: 'Irrelevant Description',
    description: 'Page description seems irrelevant',
    type: 'warning',
  },
  irrelevant_meta_keywords: {
    title: 'Irrelevant Meta Keywords',
    description: 'Page meta keywords seem irrelevant',
    type: 'warning',
  },
  irrelevant_title: {
    title: 'Irrelevant Title',
    description: 'Page title seems irrelevant',
    type: 'warning',
  },
  no_content_encoding: {
    title: 'No Content Encoding',
    description: 'Page content is not compressed',
    type: 'warning',
  },
  high_waiting_time: {
    title: 'High Waiting Time (TTFB)',
    description: 'Server response time is high',
    type: 'warning',
  },
  has_links_to_redirects: {
    title: 'Links to Redirects',
    description: 'Page links to URLs that redirect',
    type: 'warning',
  },
  has_meta_refresh_redirect: {
    title: 'Meta Refresh Redirect',
    description: 'Page uses meta refresh for redirection',
    type: 'warning',
  },
  has_render_blocking_resources: {
    title: 'Render-Blocking Resources',
    description: 'Page has render-blocking resources',
    type: 'warning',
  },
  is_link_relation_conflict: {
    title: 'Link Relation Conflict',
    description: 'Page receives conflicting follow/nofollow internal links',
    type: 'warning',
  },
  has_html_doctype: {
    title: 'HTML Doctype',
    description: 'Page has HTML doctype declaration',
  },
  meta_charset_consistency: {
    title: 'Meta Charset Consistency',
    description: 'Page meta charset tag is consistent',
  },
  is_https: { title: 'HTTPS Pages', description: 'Pages correctly using secure HTTPS protocol' },
  seo_friendly_url: {
    title: 'SEO-Friendly URL',
    description: 'URL structure follows SEO best practices',
  },
  // ... add all other possible checks from DataForSEO docs
};

export default function AuditSummaryPage() {
  const params = useParams<{ taskId: string }>();
  const taskId = params.taskId;
  // State holds the entire row from on_page_audit_results
  const [auditResultData, setAuditResultData] =
    useState<FullAuditResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  // Status derived from the fetched data
  const status = auditResultData?.status;

  // Safely extract the core summary data object from the nested structure
  const extractedSummaryData = useMemo(() => {
    // Check if summary exists and has successful status
    if (auditResultData?.summary?.status === 'success' && auditResultData.summary.data) {
      // Based on the logs, summary.data is directly the object we need (not an array)
      return auditResultData.summary.data as AuditSummaryData | null;
    }
    return null; // Return null if any check fails
  }, [auditResultData]); // Depend on the full audit data

  useEffect(() => {
    if (!taskId) {
      setError('Task ID not found.');
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      setAuditResultData(null);

      try {
        const result = await getAuditResults({ auditTaskId: taskId });

        if (!isMounted) return;

        if (result) {
          // The action now returns the full row in result.data.results
          if (result.data?.results) {
            setAuditResultData(result.data.results as unknown as FullAuditResult); // Store the full row
            setError(null); // Clear previous errors if data is fetched
          } else if (result.serverError) {
            setError(result.serverError);
          } else if (result.validationErrors) {
            setError('Validation error fetching results.'); // Or format validation errors
          } else if (result.data?.error) {
            setError(result.data.error); // Handle error returned by the action itself
          } else {
            setError('Unknown error fetching audit data.');
            console.warn(
              'Unexpected result structure from getAuditResults:',
              result,
            );
          }
        } else {
          setError('Failed to get response from action.');
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Error calling getAuditResults:', err);
        const errorMessage =
          err instanceof Error ? err.message : 'An unknown error occurred';
        setError(errorMessage);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [taskId]);

  // CLICKS.SO FILTER: Show ONLY the 5 issue types that Clicks.so shows
  const CLICKS_SO_DISPLAYED_ISSUES = [
    'is_http',           // Error: Insecure HTTP Protocol
    'no_image_alt',      // Warning: Missing Image Alt Tags  
    'no_description',    // Warning: Missing Meta Descriptions
    'low_character_count', // Warning: Low Character Count
    'low_readability_rate' // Warning: Low Readability Score
  ];

  // Derive "All Issues" from the extracted summary data checks (FILTERED)
  const allIssues = useMemo(() => {
    const checks = extractedSummaryData?.page_metrics?.checks; // Use extracted data
    if (!checks) return null;
    const issues: IssueItem[] = [];
    
    // Only process the 5 Clicks.so issue types
    for (const key of CLICKS_SO_DISPLAYED_ISSUES) {
      if (Object.prototype.hasOwnProperty.call(checks, key)) {
        const count = checks[key as keyof PageMetricsChecks];
        // Ensure count is a number and greater than 0
        if (typeof count === 'number' && count > 0) {
          const mapping = checkMappings[key];
          issues.push({
            check_id: key,
            title: mapping?.title || key.replace(/_/g, ' '),
            description: mapping?.description || 'Details unavailable', // Keep fallback for now
            affected_pages: count,
            issue_type: mapping?.type || 'warning', // Default to warning if type not mapped
          });
        }
      }
    }
    
    // Sort issues (errors first, then warnings, then alphabetically)
    issues.sort((a, b) => {
      const typeA =
        a.issue_type === 'error' ? 0 : a.issue_type === 'warning' ? 1 : 2;
      const typeB =
        b.issue_type === 'error' ? 0 : b.issue_type === 'warning' ? 1 : 2;
      if (typeA !== typeB) return typeA - typeB;
      return (a.title ?? '').localeCompare(b.title ?? '');
    });
    return issues;
  }, [extractedSummaryData]); // Depend on extracted data

  // Derive "Passed Checks" from the extracted summary data checks  
  const passedChecks = useMemo(() => {
    const checks = extractedSummaryData?.page_metrics?.checks; // Use extracted data
    if (!checks) return null;
    const passed: {
      check_id?: string;
      title?: string;
      description?: string;
    }[] = [];
    for (const key in checks) {
      if (Object.prototype.hasOwnProperty.call(checks, key)) {
        const count = checks[key as keyof PageMetricsChecks];
        // Check for 0 count specifically AND not in displayed issues
        if (count === 0 && !CLICKS_SO_DISPLAYED_ISSUES.includes(key)) {
          const mapping = checkMappings[key];
          if (mapping) {
            // Only include checks that have a predefined mapping
            passed.push({
              check_id: key,
              title: mapping.title,
              description: mapping.description,
            });
          }
        }
      }
    }
    passed.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? ''));
    return passed;
  }, [extractedSummaryData]); // Depend on extracted data

  // Extract specific summary metrics safely from the extracted data
  const onPageScore = extractedSummaryData?.page_metrics?.onpage_score;
  const pagesCrawled = extractedSummaryData?.crawl_status?.pages_crawled;
  const totalPages = extractedSummaryData?.domain_info?.total_pages;
  const pageMetricsChecks = extractedSummaryData?.page_metrics?.checks;
  const domainInfoChecks = extractedSummaryData?.domain_info?.checks;

  const renderGauge = (score: number) => {
    const size = 140;
    const strokeWidth = 14;
    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = ((100 - score) / 100) * circumference;
    
    // Color based on score
    const getColor = () => {
      if (score >= 90) return '#10b981';
      if (score >= 70) return '#22c55e';
      if (score >= 50) return '#eab308';
      if (score >= 30) return '#f97316';
      return '#ef4444';
    };
    
    return (
      <div className='relative'>
        <svg width={size} height={size} className='transform -rotate-90'>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill='none'
            stroke='#e5e7eb'
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill='none'
            stroke={getColor()}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            strokeLinecap='round'
            className='transition-all duration-500 ease-out'
          />
        </svg>
        <div className='absolute inset-0 flex items-center justify-center'>
          <span className='text-5xl font-bold'>{Math.round(score)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className='container mx-auto space-y-6 py-8'>
      {isLoading && (
        <div className='flex justify-center py-10'>
          <Loader />
        </div>
      )}

      {!isLoading && error && (
        <Alert variant='destructive' className='mb-4'>
          <XCircle className='h-4 w-4' />
          <AlertTitle>Error Loading Audit Results</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!isLoading &&
        !error &&
        status &&
        status !== 'complete' &&
        status !== 'partially_complete' &&
        status !== 'failed' && (
          <Alert className='mb-4'>
            <Info className='h-4 w-4' />
            <AlertTitle>Audit Status: {status}</AlertTitle>
            <AlertDescription>
              The audit is currently {status}. Results will be available once processing is complete.
            </AlertDescription>
          </Alert>
        )}

      {!isLoading && !error && auditResultData && (
        <div>
          {/* Header Section */}
          <div className='border-b pb-4 mb-6'>
            <div className='flex items-center justify-between mb-3'>
              <Button variant='ghost' size='sm' asChild>
                <Link href='/site-audit'>
                  <ArrowLeft className='h-4 w-4' />
                  Back to Site Audits
                </Link>
              </Button>
              <div className='text-sm text-gray-500'>
                Last Audit: {new Date(auditResultData.created_at).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric'
                })}
              </div>
            </div>
            
            <div className='flex items-center gap-2'>
              <FileSearch className='h-4 w-4 text-gray-600' />
              <Link href='/site-audit' className='text-gray-700 hover:text-gray-900 font-medium'>
                Site Audit
              </Link>
              <ChevronRight className='h-3 w-3 text-gray-400' />
              <div className='flex items-center gap-2 rounded-md bg-muted px-3 py-1'>
                <img
                  src={`https://www.google.com/s2/favicons?domain=${auditResultData.target}&sz=16`}
                  alt=""
                  className='h-4 w-4'
                />
                <span className='text-sm font-medium'>{auditResultData.target}</span>
              </div>
            </div>
          </div>

          {/* Main Metrics Grid */}
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6'>
            {/* Site Health Score */}
            <Card className='border-0 shadow-sm hover:shadow-md transition-shadow'>
              <CardHeader className='pb-2'>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-sm font-normal text-gray-600'>Site Health Score</CardTitle>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className='p-0.5'>
                          <Info className='h-3.5 w-3.5 text-gray-400' />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        <p className='max-w-xs text-xs'>Overall technical SEO health based on critical factors and best practices</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardHeader>
              <CardContent className='flex justify-center pb-6'>
                {renderGauge(onPageScore ?? 0)}
              </CardContent>
            </Card>

            {/* Pages Crawled */}
            <Card className='border-0 shadow-sm hover:shadow-md transition-shadow'>
              <CardHeader className='pb-3'>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-sm font-normal text-gray-600'>Pages Crawled</CardTitle>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className='p-0.5'>
                          <Info className='h-3.5 w-3.5 text-gray-400' />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        <p className='max-w-xs text-xs'>Total number of pages discovered and analyzed during the crawl</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardHeader>
              <CardContent>
                <div className='flex items-baseline gap-2 mb-1'>
                  <span className='text-4xl font-semibold'>{pagesCrawled ?? 0}</span>
                  <span className='text-sm text-gray-500'>pages crawled</span>
                </div>
                
                <div className='mt-4 space-y-2'>
                  <div className='flex items-center justify-between text-sm'>
                    <div className='flex items-center gap-2'>
                      <XCircle className='h-3.5 w-3.5 text-red-500' />
                      <span className='text-gray-600'>Errors</span>
                    </div>
                    <span className='font-semibold text-red-600'>
                      {calculateTotalErrors(pageMetricsChecks)}
                    </span>
                  </div>
                  
                  <div className='flex items-center justify-between text-sm'>
                    <div className='flex items-center gap-2'>
                      <AlertTriangle className='h-3.5 w-3.5 text-amber-500' />
                      <span className='text-gray-600'>Warnings</span>
                    </div>
                    <span className='font-semibold text-amber-600'>
                      {calculateTotalWarnings(pageMetricsChecks)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Basic Checks */}
            <Card className='border-0 shadow-sm hover:shadow-md transition-shadow'>
              <CardHeader className='pb-3'>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-sm font-normal text-gray-600'>Basic Checks</CardTitle>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className='p-0.5'>
                          <Info className='h-3.5 w-3.5 text-gray-400' />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        <p className='max-w-xs text-xs'>Essential technical requirements for SEO success</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardHeader>
              <CardContent>
                <TooltipProvider>
                  <div className='space-y-1'>
                    <div className='flex items-center justify-between py-1.5'>
                      <div className='flex items-center gap-2'>
                        {domainInfoChecks?.sitemap ? (
                          <CheckCircle className='h-4 w-4 text-green-500' />
                        ) : (
                          <XCircle className='h-4 w-4 text-red-500' />
                        )}
                        <span className='text-sm text-gray-700'>Sitemap</span>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className='p-0.5'>
                            <Info className='h-3 w-3 text-gray-400 hover:text-gray-600' />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                          <p className='text-xs'>XML sitemap helps search engines discover and index your pages</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    
                    <div className='flex items-center justify-between py-1.5'>
                      <div className='flex items-center gap-2'>
                        {domainInfoChecks?.robots_txt ? (
                          <CheckCircle className='h-4 w-4 text-green-500' />
                        ) : (
                          <XCircle className='h-4 w-4 text-red-500' />
                        )}
                        <span className='text-sm text-gray-700'>Robots.txt</span>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className='p-0.5'>
                            <Info className='h-3 w-3 text-gray-400 hover:text-gray-600' />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                          <p className='text-xs'>Controls search engine crawling and indexing</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>

                    <div className='flex items-center justify-between py-1.5'>
                      <div className='flex items-center gap-2'>
                        {domainInfoChecks?.ssl ? (
                          <CheckCircle className='h-4 w-4 text-green-500' />
                        ) : (
                          <XCircle className='h-4 w-4 text-red-500' />
                        )}
                        <span className='text-sm text-gray-700'>SSL Certificate</span>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className='p-0.5'>
                            <Info className='h-3 w-3 text-gray-400 hover:text-gray-600' />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                          <p className='text-xs'>SSL encryption for security and SEO ranking</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>

                    <div className='flex items-center justify-between py-1.5'>
                      <div className='flex items-center gap-2'>
                        {domainInfoChecks?.test_https_redirect ? (
                          <CheckCircle className='h-4 w-4 text-green-500' />
                        ) : (
                          <XCircle className='h-4 w-4 text-red-500' />
                        )}
                        <span className='text-sm text-gray-700'>HTTPS Redirect</span>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className='p-0.5'>
                            <Info className='h-3 w-3 text-gray-400 hover:text-gray-600' />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                          <p className='text-xs'>Redirects HTTP traffic to secure HTTPS</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                </TooltipProvider>
              </CardContent>
            </Card>
          </div>

          {/* All Issues */}
          {allIssues && allIssues.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>All Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Error Name</TableHead>
                      <TableHead>Error Description</TableHead>
                      <TableHead className='text-right'>URLs Found</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allIssues.map((issue) => (
                      <TableRow key={issue.check_id}>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            {issue.issue_type === 'error' ? (
                              <AlertTriangle className='h-4 w-4 text-red-500' />
                            ) : (
                              <AlertTriangle className='h-4 w-4 text-yellow-500' />
                            )}
                            <span className='font-medium'>{issue.title}</span>
                          </div>
                        </TableCell>
                        <TableCell className='text-sm text-muted-foreground'>
                          {issue.description}
                        </TableCell>
                        <TableCell className='text-right'>
                          <Link 
                            href={`/site-audit/${taskId}/issue/${issue.check_id}`}
                            className='text-[#0066cc] hover:text-[#0052a3] hover:underline font-medium text-sm'
                          >
                            {issue.affected_pages} Urls Found
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Passed Tests */}
          {passedChecks && passedChecks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Passed Tests</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Error Name</TableHead>
                      <TableHead>Error Description</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {passedChecks.map((check) => (
                      <TableRow key={check.check_id}>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <CheckCircle className='h-4 w-4 text-green-500' />
                            <span className='font-medium'>{check.title}</span>
                          </div>
                        </TableCell>
                        <TableCell className='text-sm text-muted-foreground'>
                          {check.description}
                        </TableCell>
                        <TableCell className='text-right text-sm text-green-600 font-medium'>
                          Test Passed
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Fallback if loading finished but no data and no error */}
      {!isLoading && !error && !auditResultData && (
        <p className='text-center text-muted-foreground'>
          No audit data available.
        </p>
      )}
    </div>
  );
}

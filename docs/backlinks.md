# Backlinks Analysis Feature Documentation

## 1. Overview and Purpose

The Backlinks Analysis feature is a comprehensive SEO tool that allows users to analyze the backlink profile of any domain. For non-technical users, backlinks are essentially links from other websites that point to your website. They're crucial for SEO because search engines like Google view backlinks as "votes of confidence" - the more high-quality websites that link to you, the more authoritative your site appears.

### 1.1 What This Feature Provides

- **Domain Overview**: Historical trends of backlink metrics over time
- **Detailed Backlinks List**: Individual backlinks with metrics like Domain Power (DP), URL Power (UP), and Spam Score (SS)
- **Anchor Text Analysis**: What text is used when linking to your site
- **Top Pages**: Which pages on your domain receive the most backlinks
- **Competitor Analysis**: Domains that share similar backlink sources

## 2. Architecture and Data Flow

### 2.1 High-Level Architecture

```
User Input → UI Components → Server Actions → Supabase Edge Function → DataForSEO API → Database Storage → UI Display
```

### 2.2 Detailed Data Flow

1. **User Initiates Analysis**

   - User enters domain in search interface
   - Domain is sanitized (remove protocols, www, trailing slashes)
   - Multiple API endpoints are called simultaneously for comprehensive data

2. **API Orchestration**

   - Five different DataForSEO endpoints are called in parallel:
     - `timeseries_summary`: Historical backlink metrics
     - `anchors`: Anchor text analysis
     - `backlinks`: Individual backlink details
     - `domain_pages`: Top pages with backlinks
     - `competitors`: Competitor domains

3. **Data Processing**

   - Raw API responses are stored in database
   - Data is retrieved and transformed for UI consumption
   - Caching mechanism prevents duplicate API calls

4. **UI Presentation**
   - Overview dashboard with charts and summary metrics
   - Detailed tables with filtering and sorting capabilities
   - Navigation between different data views

## 3. Supabase Edge Function Implementation

### 3.1 Location

`supabase/functions/fetch-backlinks-data/index.ts`

### 3.2 Purpose

The edge function serves as a secure proxy between the frontend and DataForSEO APIs, handling authentication, request orchestration, and response logging.

### 3.3 Key Responsibilities

1. **Authentication & Authorization**

   ```typescript
   // User authentication via Supabase
   const {
     data: { user },
     error: authError,
   } = await supabaseUserClient.auth.getUser();

   // Retrieve user-specific DataForSEO credentials via RPC
   const { data: credentialData, error: rpcError } =
     await supabaseAdminClient.rpc("get_user_dataforseo_credentials", {
       p_user_id: userId,
     });
   ```

2. **API Endpoint Routing**

   ```typescript
   // Supports both Backlinks API and Labs API endpoints
   const labsEndpoints = [
     "domain_rank_overview",
     "ranked_keywords",
     "competitors_domain",
     "relevant_pages",
     "domain_intersection",
   ];

   // Routes to appropriate DataForSEO API base URL
   if (labsEndpoints.includes(payload.endpoint)) {
     dfsUrl = `${DFS_LABS_API_BASE_URL}/dataforseo_labs/google/${payload.endpoint}/live`;
   } else {
     dfsUrl = `${DFS_BACKLINKS_API_BASE_URL}/${payload.endpoint}/live`;
   }
   ```

3. **Request Enhancement**

   ```typescript
   // Adds default parameters for Labs API
   if (labsEndpoints.includes(payload.endpoint)) {
     if (!dfsRequestBody.language_name)
       dfsRequestBody.language_name = "English";
     if (!dfsRequestBody.location_code) dfsRequestBody.location_code = 2840; // United States
   }

   // Special handling for timeseries data
   if (payload.endpoint === "timeseries_summary") {
     dfsRequestBody.date_from = "2019-02-01";
     if (!dfsRequestBody.date_to) {
       dfsRequestBody.date_to = new Date().toISOString().split("T")[0];
     }
   }
   ```

4. **Comprehensive Logging**

   ```typescript
   // Every API call is logged to backlinks_api_log table
   const logEntry: ApiLog = {
     user_id: userId,
     endpoint: payload.endpoint,
     target: payload.target,
     request_parameters: dfsRequestBody,
     response_status_code: responseStatus,
     response_data: responseData,
     error_message: errorMessage ?? null,
   };
   ```

5. **Error Handling**
   - Detailed error logging with credential debugging
   - Graceful handling of API failures
   - User-friendly error responses

## 4. Server Actions (`src/actions/backlinks.ts`)

### 4.1 Purpose

Server actions provide a clean interface between the UI and the database, handling data retrieval and processing.

### 4.2 Key Functions

#### 4.2.1 Search History Management

```typescript
export async function getBacklinksSearchHistory(limit: number = 10);
```

- Retrieves user's recent domain searches
- Uses PostgreSQL RPC function for efficient querying
- Returns distinct domains with latest search timestamps

#### 4.2.2 Data Retrieval Functions

```typescript
// Generic helper for fetching cached API data
async function getLatestBacklinkData<T>(domain: string, endpoint: string);

// Specific endpoint functions
export async function getTimeseriesSummaryData(domain: string);
export async function getAnchorsData(domain: string);
export async function getBacklinksData(domain: string);
export async function getDomainPagesData(domain: string);
export async function getCompetitorsData(domain: string);
```

#### 4.2.3 Overview Data Aggregation

```typescript
export async function getBacklinksOverviewData(domain: string);
```

- Fetches timeseries and domain pages data in parallel
- Combines results for overview dashboard
- Returns most recent timestamp for cache validation

### 4.3 Data Extraction Logic

```typescript
// Extracts actual data from nested API response structure
const responsePayload = logData.response_data as any;
const resultData = responsePayload?.tasks?.[0]?.result?.[0]?.items;
```

The server actions handle the complex nested structure of DataForSEO API responses and extract the relevant data arrays for UI consumption.

## 5. Database Schema

### 5.1 Primary Table: `backlinks_api_log`

```sql
CREATE TABLE backlinks_api_log (
  log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  target TEXT NOT NULL,
  request_parameters JSONB,
  response_data JSONB,
  response_status_code INTEGER,
  error_message TEXT,
  api_call_timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.2 Data Storage Strategy

1. **Raw API Response Storage**

   - Complete DataForSEO API responses stored as JSONB
   - Enables flexible data extraction without schema changes
   - Preserves all metadata for future analysis

2. **Query Optimization**

   ```sql
   -- Example query pattern used by server actions
   SELECT response_data, api_call_timestamp, error_message
   FROM backlinks_api_log
   WHERE user_id = $1
     AND target = $2
     AND endpoint = $3
     AND response_data->>'status_code' = '20000'
     AND error_message IS NULL
   ORDER BY api_call_timestamp DESC
   LIMIT 1;
   ```

3. **Search History RPC Function**
   ```sql
   CREATE OR REPLACE FUNCTION get_user_backlinks_history(p_user_id UUID, p_limit INT)
   RETURNS TABLE(domain TEXT, last_searched_at TIMESTAMPTZ)
   ```
   - Efficient retrieval of distinct domains per user
   - Returns latest search timestamp for each domain

### 5.3 Credential Management

User DataForSEO credentials are stored in user metadata and retrieved via RPC:

```sql
-- Called by edge function to get user-specific API credentials
SELECT * FROM get_user_dataforseo_credentials(user_id);
```

## 6. UI Components and Data Presentation

### 6.1 Navigation Structure

```
/backlinks/[domain]/
├── overview/          # Dashboard with charts and top pages
├── backlinks/         # Detailed backlinks table
├── anchors/           # Anchor text analysis
├── top-pages/         # Top pages by backlinks
└── competitors/       # Competitor analysis
```

### 6.2 Key UI Components

#### 6.2.1 Landing Page (`components/backlinks/landing-content.tsx`)

- Domain input with sanitization
- Search history display
- Parallel API endpoint triggering
- Navigation to overview page

#### 6.2.2 Overview Dashboard (`components/backlinks/overview-display.tsx`)

- **Summary Cards**: Latest metrics (Domain Power, Referring Domains, Backlinks)
- **Time Series Charts**: Historical trends using Chart.js
- **Top Pages Table**: Preview of highest-performing pages
- **Data Processing**: Complex date parsing and chart data transformation

#### 6.2.3 Data Tables

Each data type has dedicated table components with:

- **Custom Column Definitions**: Tailored to data structure
- **Advanced Filtering**: Text search and number range filters
- **Sorting Capabilities**: All columns sortable
- **Responsive Design**: Mobile-friendly layouts

#### 6.2.4 Specialized Columns

**Backlinks Table** (`backlinks-columns.tsx`):

- Domain/URL with favicons
- Metrics: DP (Domain Power), UP (URL Power), SS (Spam Score)
- Anchor text analysis
- Dofollow/nofollow indicators
- Date tracking (first seen, last seen)

**Anchors Table** (`anchors-columns.tsx`):

- Anchor text with search functionality
- Referring domains and backlinks counts
- Date tracking

**Competitors Table** (`competitors-columns.tsx`):

- Competitor domains with favicons
- Intersection counts (shared referring domains)

### 6.3 Data Visualization

#### 6.3.1 Chart Implementation

```typescript
// Time series data processing for charts
const mapToXY = (key: keyof TimeseriesItem) =>
  data?.timeseries?.map((item) => ({
    x: new Date(item.date).valueOf(), // Convert to timestamp
    y: typeof item[key] === "number" ? item[key] : null,
  }));

// Chart.js configuration with time scale
const chartOptions: ChartOptions<"line"> = {
  scales: {
    x: {
      type: "time",
      time: { unit: "month" },
    },
  },
};
```

#### 6.3.2 Data Formatting

```typescript
// Number formatting for large values
const formatNumber = (num?: number | null): string => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
  return num?.toString() ?? "-";
};
```

## 7. Integration Points

### 7.1 Domain Context

```typescript
// Global domain state management
const { setCurrentDomain } = useDomain();
useEffect(() => {
  if (decodedDomain) setCurrentDomain(decodedDomain);
}, [decodedDomain, setCurrentDomain]);
```

### 7.2 Data Availability Hooks

```typescript
// Checks if data exists for domain across different features
const { hasBacklinksData, hasSiteStatsData, isLoading } =
  useDataAvailability(domain);
```

### 7.3 SEO Analysis Integration

- Shared search interface (`components/seo-analysis/backlinks-search.tsx`)
- Unified navigation between backlinks and site stats
- Parallel data fetching for comprehensive analysis

### 7.4 Site Stats Integration

```typescript
// Automatic site stats analysis alongside backlinks
initiateSiteStatsAnalysis(sanitizedDomain).then((result) => {
  if (result.error) console.error("Error initiating site stats:", result.error);
});
```

## 8. Error Handling and User Experience

### 8.1 Progressive Enhancement

1. **Immediate Navigation**: Users are redirected to results page before API calls complete
2. **Background Processing**: API calls continue in background with toast notifications
3. **Graceful Degradation**: Partial data display when some endpoints fail

### 8.2 Error States

- **Authentication Errors**: Redirect to login or settings
- **API Failures**: Specific error messages with retry options
- **Data Not Found**: Clear messaging about running analysis first
- **Partial Failures**: Warning notifications with available data shown

### 8.3 Loading States

- **Skeleton Loaders**: For search history and data tables
- **Progress Indicators**: During API calls and navigation
- **Real-time Updates**: Toast notifications for completion status

## 9. Performance Optimizations

### 9.1 Parallel Processing

```typescript
// All endpoints called simultaneously
const promises = endpointsToFetch.map((endpoint) =>
  supabase.functions.invoke("fetch-backlinks-data", {
    body: JSON.stringify({ endpoint, target: domain }),
  })
);
```

### 9.2 Intelligent Caching

- Database-first approach: Check for existing data before API calls
- Timestamp-based cache validation
- User-specific data isolation

### 9.3 Efficient Data Queries

```typescript
// Single query with specific filters
.eq('response_data->>status_code', '20000') // Only successful responses
.is('error_message', null) // No errors
.order('api_call_timestamp', { ascending: false })
.limit(1) // Most recent only
```

### 9.4 Component Optimization

- Memoized expensive calculations
- Lazy loading for large data sets
- Virtual scrolling for tables (via DataTable component)

## 10. Security Considerations

### 10.1 Credential Management

- User credentials stored in encrypted user metadata
- RPC functions for secure credential retrieval
- No client-side exposure of API keys

### 10.2 Data Isolation

- All queries filtered by authenticated user ID
- Row-level security through Supabase policies
- Edge function authentication validation

### 10.3 Input Sanitization

```typescript
// Domain sanitization before API calls
const sanitizedDomain = domain
  .trim()
  .toLowerCase()
  .replace(/^https?:\/\//, "")
  .replace(/^www\./, "")
  .replace(/\/$/, "");
```

## 11. Future Enhancement Opportunities

### 11.1 Real-time Updates

- WebSocket integration for live backlink monitoring
- Automatic refresh when new data becomes available

### 11.2 Advanced Analytics

- Backlink velocity tracking
- Competitor comparison dashboards
- Historical trend analysis with alerts

### 11.3 Export Capabilities

- CSV/Excel export for all data tables
- PDF report generation
- Automated email reports

### 11.4 Enhanced Filtering

- Date range filters for time-based data
- Advanced search with multiple criteria
- Saved filter presets

### 11.5 Performance Monitoring

- API response time tracking
- Error rate monitoring
- User engagement analytics

## 12. Technical Debt and Known Issues

### 12.1 Type Safety

- Heavy use of `any` types in API response handling
- Need for proper TypeScript interfaces for DataForSEO responses

### 12.2 Error Handling

- Some edge cases in date parsing logic
- Inconsistent error message formatting

### 12.3 Code Duplication

- Similar patterns across different endpoint handlers
- Repeated filter functions in column definitions

### 12.4 Performance

- Large datasets may cause UI lag
- No pagination for extremely large backlink lists

This documentation provides a comprehensive overview of the backlinks analysis feature, covering everything from user-facing functionality to technical implementation details. The system is designed to be scalable, secure, and user-friendly while providing powerful SEO analysis capabilities.

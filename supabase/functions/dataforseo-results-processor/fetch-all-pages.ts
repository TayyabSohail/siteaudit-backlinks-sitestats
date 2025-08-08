// Alternative approach: Fetch ALL pages and filter client-side
// This avoids DataForSEO's filter limitations

export async function fetchAllPagesAndFilter(mainTaskId, dfsTaskId, targetUrl, DFS_API_BASE, DFS_AUTH_HEADER) {
  console.log(`[${mainTaskId}] Starting fetch-all-pages approach...`);
  
  const url = `${DFS_API_BASE}/on_page/pages`;
  let allPages = [];
  let offset = 0;
  const pageLimit = 100;
  let hasMore = true;
  let pageNumber = 1;
  
  // Fetch ALL pages without any filters
  while (hasMore) {
    const requestPayload = {
      id: dfsTaskId,
      limit: pageLimit,
      offset: offset
      // NO FILTERS - get everything
    };
    
    const requestBodyJson = JSON.stringify([requestPayload]);
    
    console.log(`[${mainTaskId}] Fetching page ${pageNumber} (offset=${offset})...`);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: DFS_AUTH_HEADER,
          'Content-Type': 'application/json'
        },
        body: requestBodyJson,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      const data = await response.json();
      
      if (!response.ok || data.status_code >= 40000) {
        console.error(`[${mainTaskId}] API Error: ${data.status_message}`);
        if (offset === 0) {
          throw new Error(`Failed to fetch pages: ${data.status_message}`);
        }
        break;
      }
      
      if (data?.tasks?.[0]?.result?.[0]) {
        const result = data.tasks[0].result[0];
        const pageItems = result.items || [];
        
        console.log(`[${mainTaskId}] Page ${pageNumber} returned ${pageItems.length} items`);
        
        allPages = allPages.concat(pageItems);
        
        if (pageItems.length < pageLimit) {
          hasMore = false;
          console.log(`[${mainTaskId}] Fetched all pages. Total: ${allPages.length}`);
        } else {
          offset += pageLimit;
          pageNumber++;
          
          // Safety limit
          if (pageNumber > 50) {
            console.warn(`[${mainTaskId}] Stopping at 50 pages (5000 items)`);
            hasMore = false;
          }
        }
      } else {
        hasMore = false;
      }
    } catch (error) {
      console.error(`[${mainTaskId}] Error fetching page ${pageNumber}:`, error);
      if (offset === 0) throw error;
      hasMore = false;
    }
  }
  
  console.log(`[${mainTaskId}] Total pages fetched: ${allPages.length}`);
  
  // Now filter the pages client-side based on checks
  const filteredResults = {};
  
  // Filter for each check type
  const checkFilters = {
    'has_html_doctype': (page) => page.checks?.has_html_doctype === false,
    'is_https': (page) => page.checks?.is_https === false, // HTTP pages
    'is_http': (page) => page.checks?.is_https === false, // Same as above
    'is_redirect': (page) => page.status_code >= 300 && page.status_code < 400,
    'is_www': (page) => page.checks?.is_www === true,
    'seo_friendly_url': (page) => page.checks?.seo_friendly_url === false,
    'seo_friendly_url_keywords_check': (page) => page.checks?.seo_friendly_url_keywords_check === false,
    'seo_friendly_url_characters_check': (page) => page.checks?.seo_friendly_url_characters_check === false,
    'seo_friendly_url_dynamic_check': (page) => page.checks?.seo_friendly_url_dynamic_check === false,
    'seo_friendly_url_relative_length_check': (page) => page.checks?.seo_friendly_url_relative_length_check === false,
    'no_content_encoding': (page) => page.checks?.no_content_encoding === true,
    'meta_charset_consistency': (page) => page.checks?.meta_charset_consistency === false,
    'low_content_rate': (page) => page.checks?.low_content_rate === true,
    'low_character_count': (page) => page.checks?.low_character_count === true,
    'title_too_short': (page) => page.checks?.title_too_short === true,
    'title_too_long': (page) => page.checks?.title_too_long === true,
    'no_description': (page) => page.checks?.no_description === true,
    'no_h1_tag': (page) => page.checks?.no_h1_tag === true,
    'duplicate_title': (page) => page.checks?.duplicate_title === true,
    'duplicate_description': (page) => page.checks?.duplicate_description === true,
    'is_broken': (page) => page.checks?.is_broken === true,
    'is_4xx_code': (page) => page.status_code >= 400 && page.status_code < 500,
    'is_5xx_code': (page) => page.status_code >= 500 && page.status_code < 600,
    'is_orphan_page': (page) => page.checks?.is_orphan_page === true,
    'has_links_to_redirects': (page) => page.checks?.has_links_to_redirects === true,
    'https_to_http_links': (page) => page.checks?.https_to_http_links === true,
    'canonical': (page) => page.meta?.canonical && page.meta.canonical !== page.url,
    'no_doctype': (page) => page.checks?.no_doctype === true,
    'low_readability_rate': (page) => page.checks?.low_readability_rate === true,
    'high_loading_time': (page) => page.checks?.high_loading_time === true,
    'high_waiting_time': (page) => page.checks?.high_waiting_time === true,
    'has_render_blocking_resources': (page) => page.checks?.has_render_blocking_resources === true,
    'deprecated_html_tags': (page) => page.checks?.deprecated_html_tags === true,
    'large_page_size': (page) => page.checks?.large_page_size === true,
    'lorem_ipsum': (page) => page.checks?.lorem_ipsum === true,
    'irrelevant_title': (page) => page.checks?.irrelevant_title === true,
    'irrelevant_description': (page) => page.checks?.irrelevant_description === true,
  };
  
  // Apply filters
  for (const [checkName, filterFn] of Object.entries(checkFilters)) {
    const filtered = allPages.filter(filterFn);
    if (filtered.length > 0) {
      console.log(`[${mainTaskId}] ${checkName}: ${filtered.length} pages match`);
      
      // Map to appropriate column name
      const columnMappings = {
        'has_html_doctype': 'has_html_doctype_results',
        'is_https': 'is_https_results',
        'is_http': 'is_https_results',
        'is_redirect': 'is_redirect_results',
        'is_www': 'is_www_results',
        'seo_friendly_url': 'seo_friendly_url_results',
        'seo_friendly_url_keywords_check': 'seo_friendly_url_keywords_check_results',
        'seo_friendly_url_characters_check': 'seo_friendly_url_characters_check_results',
        'seo_friendly_url_dynamic_check': 'seo_friendly_url_dynamic_check_results',
        'seo_friendly_url_relative_length_check': 'seo_friendly_url_relative_length_check_results',
        'no_content_encoding': 'no_content_encoding_results',
        'meta_charset_consistency': 'meta_charset_consistency_results',
        'low_content_rate': 'low_content_rate_results',
        'low_character_count': 'low_character_count_results',
        'title_too_short': 'title_too_short_results',
        'title_too_long': 'title_too_long_results',
        'no_description': 'pages_no_description_results',
        'no_h1_tag': 'pages_no_h1_tag_results',
        'duplicate_title': 'duplicate_title_results',
        'duplicate_description': 'duplicate_description_results',
        'is_broken': 'pages_is_broken_results',
        'is_4xx_code': 'pages_is_4xx_code_results',
        'is_5xx_code': 'pages_is_5xx_code_results',
        'is_orphan_page': 'pages_is_orphan_page_results',
        'has_links_to_redirects': 'has_links_to_redirects_results',
        'https_to_http_links': 'https_to_http_links_results',
        'canonical': 'canonical_results',
        'no_doctype': 'no_doctype_results',
        'low_readability_rate': 'low_readability_results',
        'high_loading_time': 'high_loading_time_results',
        'high_waiting_time': 'high_waiting_time_results',
        'has_render_blocking_resources': 'has_render_blocking_resources_results',
        'deprecated_html_tags': 'deprecated_html_tags_results',
        'large_page_size': 'large_page_size_results',
        'lorem_ipsum': 'lorem_ipsum_results',
        'irrelevant_title': 'irrelevant_title_results',
        'irrelevant_description': 'irrelevant_description_results',
      };
      
      const columnName = columnMappings[checkName];
      if (columnName) {
        // Store simplified data (just URLs for most cases)
        filteredResults[columnName] = filtered.map(page => page.url || page);
      }
    }
  }
  
  console.log(`[${mainTaskId}] Client-side filtering complete`);
  return filteredResults;
}
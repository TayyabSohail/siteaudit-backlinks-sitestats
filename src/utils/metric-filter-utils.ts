import { type GSCSearchResponse } from '@/schemas/gsc/advanced-search';
import { GSCMetricFiltersPreset } from '@/schemas/gsc/filter-preset';

/**
 * Filters GSC search results based on metric filter criteria
 * @param rows - The search result rows to filter
 * @param filters - The metric filters to apply
 * @returns Filtered array of search result rows
 */
export function filterGSCResultsByMetrics(
  rows: GSCSearchResponse['rows'],
  filters: GSCMetricFiltersPreset,
): GSCSearchResponse['rows'] {
  return rows.filter((row) => {
    // Filter by clicks
    if (filters.minClicks !== undefined && row.clicks < filters.minClicks) {
      return false;
    }
    if (filters.maxClicks !== undefined && row.clicks > filters.maxClicks) {
      return false;
    }

    // Filter by impressions
    if (
      filters.minImpressions !== undefined &&
      row.impressions < filters.minImpressions
    ) {
      return false;
    }
    if (
      filters.maxImpressions !== undefined &&
      row.impressions > filters.maxImpressions
    ) {
      return false;
    }

    // Filter by CTR (convert to percentage for comparison)
    const ctrPercentage = row.ctr * 100;
    if (filters.minCTR !== undefined && ctrPercentage < filters.minCTR) {
      return false;
    }
    if (filters.maxCTR !== undefined && ctrPercentage > filters.maxCTR) {
      return false;
    }

    // Filter by position
    if (
      filters.minPosition !== undefined &&
      row.position < filters.minPosition
    ) {
      return false;
    }
    if (
      filters.maxPosition !== undefined &&
      row.position > filters.maxPosition
    ) {
      return false;
    }

    return true;
  });
}

/**
 * Recalculates summary statistics for filtered results
 * @param rows - The filtered rows
 * @returns Summary statistics object
 */
export function calculateFilteredSummary(rows: GSCSearchResponse['rows']) {
  const rowCount = rows.length;
  const totalClicks = rows.reduce((sum, row) => sum + (row.clicks || 0), 0);
  const totalImpressions = rows.reduce(
    (sum, row) => sum + (row.impressions || 0),
    0,
  );
  const avgCtr =
    rowCount > 0
      ? (rows.reduce((sum, row) => sum + (row.ctr || 0), 0) / rowCount) * 100
      : 0;

  return {
    rowCount,
    totalClicks,
    totalImpressions,
    avgCtr,
    hasData: rowCount > 0,
  };
}

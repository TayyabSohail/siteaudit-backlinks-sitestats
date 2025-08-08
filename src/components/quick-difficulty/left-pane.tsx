'use client';
import { useSearchKeyword } from '@/hooks/actions/search-keyword';

import { getSummedStats } from '@/lib/helpers/serp';
import { useQuickDifficultyStore } from '@/lib/store/quick-difficulty';

import { DataFallbackWrapper } from '../common/data-fallback';
import {
  KeywordSummary,
  KeywordSummarySkeleton,
} from '../dashboard/keyword-summary';
import {
  KeywordSuggestions,
  KeywordSuggestionsSkeleton,
} from '../dashboard/keywords-suggestions';
import { SearchTrends, SearchTrendsSkeleton } from '../dashboard/search-trends';
import { SerpTabs } from '../keyword-research/serp/serp-tabs';
import { SummedStats } from '../keyword-research/serp/summed-states';

export function QuickDifficultyLeftPane() {
  const { result, metadata, input } = useQuickDifficultyStore();
  const monthlySearches = result?.monthlySearches || [];
  const summary = result?.summary;
  const serpAnalysisData = result?.serpAnalysis || [];
  const suggestions = result?.suggestions || [];
  const { average, lowest } = getSummedStats(serpAnalysisData);

  const { execute } = useSearchKeyword();

  const handleConfirm = (keyword: string) => {
    if (input && keyword) {
      execute({
        keywordFunction: 'google_related_keywords',
        keyword,
        locationCode: input?.locationCode || 2840,
        limit: 1,
        depth: 0,
        searchType: 'searchbar',
      });
    }
  };

  return (
    <div className='space-y-6'>
      <DataFallbackWrapper
        metadata={metadata}
        skeleton={<KeywordSummarySkeleton />}
        className='min-h-36'
        hasNoData={!summary?.keyword}
        dataName='Keyword Summary'
      >
        {summary && <KeywordSummary summary={summary} />}
      </DataFallbackWrapper>
      <DataFallbackWrapper
        metadata={metadata}
        skeleton={<SearchTrendsSkeleton />}
        className='min-h-[300px]'
        hasNoData={monthlySearches.length === 0}
        dataName='Search Trends'
      >
        <SearchTrends monthlySearches={monthlySearches} />
      </DataFallbackWrapper>
      <DataFallbackWrapper
        className='min-h-[400px]'
        metadata={metadata}
        hasNoData={serpAnalysisData.length === 0}
        dataName='SERP Data'
      >
        <SerpTabs serpAnalysisData={serpAnalysisData} />
      </DataFallbackWrapper>
      <DataFallbackWrapper
        className='min-h-[300px]'
        metadata={metadata}
        hasNoData={serpAnalysisData.length === 0}
        dataName='SERP Statistics'
      >
        <SummedStats stats={{ lowest, average }} />
      </DataFallbackWrapper>
      <DataFallbackWrapper
        metadata={metadata}
        skeleton={<KeywordSuggestionsSkeleton />}
        className='min-h-36'
        hasNoData={!suggestions.length}
        dataName='Keyword Suggestions'
      >
        <KeywordSuggestions
          suggestions={suggestions}
          onConfirm={(keyword) => handleConfirm(keyword)}
        />
      </DataFallbackWrapper>
    </div>
  );
}

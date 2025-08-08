import * as dfsClient from 'dataforseo-client';

import { KeywordSearchResponse } from '@/schemas/keyword-search/keyword-search';

import { getCountryFromDFSCode } from '@/constants/dataforseo/locations';

export function googleKeywordSuggestionsTransformer(
  data: dfsClient.IDataforseoLabsGoogleKeywordSuggestionsLiveResponseInfo | null,
): KeywordSearchResponse['suggestions'] {
  // Extract main result data from the response
  const taskResult = data?.tasks?.[0]?.result;
  if (!taskResult || !Array.isArray(taskResult) || taskResult.length === 0) {
    return [];
  }

  // Get seed keyword data and related keywords
  const seedKeywordData = taskResult[0];
  const items = seedKeywordData?.items || [];

  // Extract monthly searches from seed keyword
  const _monthlySearches =
    seedKeywordData?.seed_keyword_data?.keyword_info?.monthly_searches?.map(
      (ms) => ({
        year: ms?.year || null,
        month: ms?.month || null,
        search_volume: ms?.search_volume || null,
      }),
    ) || [];

  // Process the seed keyword
  const seedKeyword = {
    keyword: seedKeywordData?.seed_keyword || '',
    volume:
      seedKeywordData?.seed_keyword_data?.keyword_info?.search_volume || null,
    cpc: seedKeywordData?.seed_keyword_data?.keyword_info?.cpc || null,
    ppc: seedKeywordData?.seed_keyword_data?.keyword_info?.competition || null,
    score:
      seedKeywordData?.seed_keyword_data?.keyword_properties
        ?.keyword_difficulty || null,
  };

  const keywords = [
    seedKeyword,
    ...items
      .map((item) => ({
        keyword: item?.keyword || '',
        volume: item?.keyword_info?.search_volume || null,
        cpc: item?.keyword_info?.cpc || null,
        ppc: item?.keyword_info?.competition || null,
        score: item?.keyword_properties?.keyword_difficulty || null,
      }))
      .sort((a, b) => (b.volume || 0) - (a.volume || 0)),
  ];

  // Create summary from seed keyword data
  const _summary = {
    ...seedKeyword,
    location: getCountryFromDFSCode(seedKeywordData?.location_code)
      ?.countryCode,
  };

  return keywords.map((k) => k.keyword);
}

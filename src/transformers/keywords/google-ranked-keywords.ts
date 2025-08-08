import * as dfsClient from 'dataforseo-client';

import { KeywordItem } from '@/schemas/keyword-search/base-keyword';
import { KeywordDetailsResponse } from '@/schemas/keyword-search/keyword-search';

import { getCountryFromDFSCode } from '@/constants/dataforseo/locations';

export function googleRankedKeywordsTransformer(
  data: dfsClient.DataforseoLabsGoogleRankedKeywordsLiveResponseInfo | null,
): KeywordDetailsResponse {
  const tasks = data?.tasks || [];
  const processedData: KeywordDetailsResponse = {
    monthlySearches: [],
    keywords: [],
    summary: {
      keyword: '',
    },
  };
  const keywords: KeywordItem[] = [];
  tasks.forEach((task, i) => {
    const results = task?.result || [];
    results.forEach((result, j) => {
      const items = result?.items || [];
      items.forEach((item, k) => {
        if (item?.keyword_data?.keyword) {
          const keyword = {
            keyword: item.keyword_data?.keyword,
            volume: item.keyword_data?.keyword_info?.search_volume || null,
            cpc: item.keyword_data?.keyword_info?.cpc || null,
            ppc: item.keyword_data?.keyword_info?.competition || null,
            score: item.keyword_data?.keyword_properties?.keyword_difficulty,
          };
          keywords.push(keyword);
          // * Make summary and monthly searches from the first item
          if (!i && !j && !k) {
            processedData.summary = {
              ...keyword,
              location: getCountryFromDFSCode(item.keyword_data?.location_code)
                ?.countryCode,
            };
            processedData.monthlySearches =
              item.keyword_data?.keyword_info?.monthly_searches?.map((s) => ({
                month: s?.month || null,
                search_volume: s?.search_volume || null,
                year: s?.year || null,
              })) || [];
          }
        }
      });
    });
  });
  processedData.keywords = keywords;
  return processedData;
}

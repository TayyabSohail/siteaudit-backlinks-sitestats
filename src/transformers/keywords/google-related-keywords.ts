import * as dfsClient from 'dataforseo-client';

import { KeywordItem } from '@/schemas/keyword-search/base-keyword';
import { KeywordDetailsResponse } from '@/schemas/keyword-search/keyword-search';

import { getCountryFromDFSCode } from '@/constants/dataforseo/locations';

export function googleRelatedKeywordsTransformer(
  data: dfsClient.IDataforseoLabsGoogleRelatedKeywordsLiveResponseInfo | null,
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
      // * Make summary and monthly searches from seed keyword
      if (!i && !j && result?.seed_keyword_data?.keyword) {
        processedData.monthlySearches =
          result?.seed_keyword_data?.keyword_info?.monthly_searches?.map(
            (s) => ({
              month: s?.month || null,
              search_volume: s?.search_volume || null,
              year: s?.year || null,
            }),
          ) || [];
        const keyword = {
          keyword: result?.seed_keyword_data?.keyword || '',
          volume:
            result?.seed_keyword_data?.keyword_info?.search_volume || null,
          cpc: result?.seed_keyword_data?.keyword_info?.cpc || null,
          ppc: result?.seed_keyword_data?.keyword_info?.competition || null,
          score:
            result?.seed_keyword_data?.keyword_properties?.keyword_difficulty,
        };
        keywords.push(keyword);
        processedData.summary = {
          ...keyword,
          location: getCountryFromDFSCode(
            result?.seed_keyword_data?.location_code,
          )?.countryCode,
        };
      }
      items.forEach((item) => {
        if (
          item?.keyword_data?.keyword &&
          item.keyword_data?.keyword !== result?.seed_keyword
        ) {
          const keyword = {
            keyword: item.keyword_data?.keyword,
            volume: item.keyword_data?.keyword_info?.search_volume || null,
            cpc: item.keyword_data?.keyword_info?.cpc || null,
            ppc: item.keyword_data?.keyword_info?.competition || null,
            score: item.keyword_data?.keyword_properties?.keyword_difficulty,
          };
          keywords.push(keyword);
          item.related_keywords?.forEach((keyword) => {
            if (keyword && keyword !== result?.seed_keyword)
              keywords.push({ keyword });
          });
        }
      });
    });
  });
  processedData.keywords = keywords;
  return processedData;
}

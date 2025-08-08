import * as dfsClient from 'dataforseo-client';

import { KeywordItem } from '@/schemas/keyword-search/base-keyword';

export function bulkKeywordDifficultyTransformer(
  data: dfsClient.IDataforseoLabsGoogleBulkKeywordDifficultyLiveResponseInfo | null,
): KeywordItem[] {
  const tasks = data?.tasks || [];
  const processedData: KeywordItem[] = [];
  tasks.forEach((task) => {
    const results = task?.result || [];
    results.forEach((result) => {
      const items = result?.items || [];
      items.forEach((item) => {
        if (item?.keyword && item.keyword_difficulty)
          processedData.push({
            keyword: item.keyword,
            score: item.keyword_difficulty,
          });
      });
    });
  });

  return processedData;
}

import * as dfsClient from 'dataforseo-client';

import { BaseSerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

export function googleOrganicSerpTransformer(
  data: dfsClient.SerpGoogleOrganicLiveRegularResponseInfo | null,
): BaseSerpAnalysis[] {
  const tasks = data?.tasks || [];
  const BaseSerpAnalysis: BaseSerpAnalysis[] = [];

  tasks.forEach((task) => {
    const results = task?.result || [];
    results.forEach((result) => {
      const items = result?.items || [];
      items.forEach((item: dfsClient.OrganicSerpElementItem | undefined) => {
        if (item) {
          const BaseSerpAnalysisItem: BaseSerpAnalysis = {
            domain: item?.domain || '',
            url: item?.url || '',
            favicon: `https://www.google.com/s2/favicons?domain=${item.domain}&sz=64`,
            title: item?.title || '',
          };
          BaseSerpAnalysis.push(BaseSerpAnalysisItem);
        }
      });
    });
  });

  return BaseSerpAnalysis;
}

import * as dfsClient from 'dataforseo-client';

import { RankingTraffic } from '@/schemas/keyword-search/serp-analysis';

export function rankingTrafficTransformer(
  data: dfsClient.DataforseoLabsGoogleRankedKeywordsLiveResponseInfo | null,
): RankingTraffic {
  const task = data?.tasks?.[0];
  const result = task?.result?.[0];
  const BaseSerpAnalysis: RankingTraffic = {
    domainKeywords: result?.total_count,
    domainTraffic: result?.metrics?.organic?.etv,
    urlKeywords: result?.total_count,
    urlTraffic: result?.metrics?.organic?.etv,
  };

  return BaseSerpAnalysis;
}

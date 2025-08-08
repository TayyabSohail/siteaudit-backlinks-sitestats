import * as dfsClient from 'dataforseo-client';

import {
  PartialSerpAnalysis,
  SerpAnalysis,
  SerpAnalysisResponse,
} from '@/schemas/keyword-search/serp-analysis';

import { parseDataForSEOError } from '@/lib/dataforseo/error';

import { env } from '@/env';
import { rankingTrafficTransformer } from '@/transformers/serp/ranking-traffic';

export async function rankTrafficController(
  labsClient: dfsClient.DataforseoLabsApi,
  locationCode: number,
  baseSerpData: PartialSerpAnalysis[],
): Promise<SerpAnalysisResponse> {
  try {
    let totalCost = 0;
    const rankingPromises = baseSerpData.map(async (partialSerpData) => {
      if (env.NEXT_PUBLIC_TEST_MODE) {
        const serpData: SerpAnalysis = {
          ...partialSerpData,
          urlKeywords: Math.random() * 10000,
          urlTraffic: Math.random() * 10000,
          domainKeywords: Math.random() * 10000,
          domainTraffic: Math.random() * 10000,
        };
        return serpData;
      }

      const domain = partialSerpData.domain;
      const url = partialSerpData.url;
      const isDomainSame = new URL(url).pathname === '/';
      const domainTask =
        new dfsClient.DataforseoLabsGoogleRankedKeywordsLiveRequestInfo({
          target: domain,
          location_code: locationCode,
          language_code: 'en',
          limit: 1,
        });
      const domainResponse = await labsClient.googleRankedKeywordsLive([
        domainTask,
      ]);
      totalCost += domainResponse?.cost ?? 0;
      console.log(
        'googleRankedKeywordsLive domainResponse',
        JSON.stringify(domainResponse),
        '\n\n',
      );
      const domainData = rankingTrafficTransformer(domainResponse);

      const serpData: SerpAnalysis = {
        ...partialSerpData,
        ...domainData,
      };
      if (!isDomainSame) {
        const urlTask =
          new dfsClient.DataforseoLabsGoogleRankedKeywordsLiveRequestInfo({
            target: url,
            location_code: locationCode,
            language_code: 'en',
            limit: 1,
          });
        const urlResponse = await labsClient.googleRankedKeywordsLive([
          urlTask,
        ]);
        console.log(
          'googleRankedKeywordsLive urlResponse',
          JSON.stringify(urlResponse),
          '\n\n',
        );
        totalCost += urlResponse?.cost ?? 0;
        const urlData = rankingTrafficTransformer(urlResponse);
        serpData.urlKeywords = urlData.urlKeywords;
        serpData.urlTraffic = urlData.urlTraffic;
      }
      return serpData;
    });

    const results = await Promise.all(rankingPromises);
    return { serpData: results, cost: totalCost };
  } catch (error) {
    throw new Error(
      parseDataForSEOError(error, 'Error while getting ranking traffic data'),
    );
  }
}

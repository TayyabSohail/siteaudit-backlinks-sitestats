import * as dfsClient from 'dataforseo-client';

import { SerpAnalysisResponse } from '@/schemas/keyword-search/serp-analysis';

import { parseDataForSEOError } from '@/lib/dataforseo/error';
import { DomDetailerClient } from '@/lib/domdetailer-client';

import { rankTrafficController } from './rank-traffic';
import { serpAnalysisController } from './serp-analysis';

export async function completeSerpAnalysisController(
  labsClient: dfsClient.DataforseoLabsApi,
  serpClient: dfsClient.SerpApi,
  domdetailerClient: DomDetailerClient,
  params: { keyword: string; locationCode: number; maxResults?: number },
): Promise<SerpAnalysisResponse> {
  try {
    const { cost: serpCost, serpData: partialSerpData } =
      await serpAnalysisController(serpClient, domdetailerClient, params);
    const { cost: rankingCost, serpData: completeSerpData } =
      await rankTrafficController(
        labsClient,
        params.locationCode,
        partialSerpData.slice(0, params.maxResults ?? 10),
      );
    const serpData = completeSerpData.map((d) => ({
      ...d,
      hasURLs: d.url.includes(params.keyword.replaceAll(' ', '-')),
    }));
    return { serpData, cost: serpCost + rankingCost };
  } catch (error) {
    throw new Error(
      parseDataForSEOError(error, 'Error in complete serp analysis'),
    );
  }
}

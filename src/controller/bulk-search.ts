import * as dfsClient from 'dataforseo-client';

import { KeywordItem } from '@/schemas/keyword-search/base-keyword';
import { BulkSearchRequest } from '@/schemas/keyword-search/bulk-search';

import { parseDataForSEOError } from '@/lib/dataforseo/error';

import { env } from '@/env';
import { bulkKeywordDifficultyTransformer } from '@/transformers/keywords/bulk-keyword-difficulty';

export async function getBulkDifficultyController(
  labsClient: dfsClient.DataforseoLabsApi,
  params: BulkSearchRequest,
): Promise<{
  keywordsData: KeywordItem[];
  cost: number;
}> {
  if (env.NEXT_PUBLIC_TEST_MODE) {
    return {
      keywordsData: params.keywords.map((k) => ({
        keyword: k,
        score: Math.random() * 100,
      })),
      cost: 0,
    };
  }
  try {
    const task =
      new dfsClient.DataforseoLabsGoogleBulkKeywordDifficultyLiveRequestInfo({
        location_code: params.locationCode,
        language_code: 'en',
        keywords: params.keywords,
      });
    const response = await labsClient.googleBulkKeywordDifficultyLive([task]);
    console.log(
      'googleBulkKeywordDifficultyLive response',
      JSON.stringify(response),
      '\n\n',
    );
    const keywordsData = bulkKeywordDifficultyTransformer(response);
    const cost = response?.cost ?? 0;
    return { keywordsData, cost };
  } catch (error) {
    throw new Error(
      parseDataForSEOError(
        error,
        'Error while getting bulk keyword difficulty',
      ),
    );
  }
}

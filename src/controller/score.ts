import * as dfsClient from 'dataforseo-client';

import {
  KeywordScoreSearchFormValues,
  KeywordScoreSearchResponse,
} from '@/schemas/keyword-search/score';

import { parseDataForSEOError } from '@/lib/dataforseo/error';
import { googleRelatedKeywords } from '@/constants/dataforseo/data/google-related-keywords';

import { env } from '@/env';
import { googleRelatedKeywordsTransformer } from '@/transformers/keywords/google-related-keywords';

export async function getKeywordScoreController(
  labsClient: dfsClient.DataforseoLabsApi,
  params: KeywordScoreSearchFormValues,
): Promise<KeywordScoreSearchResponse> {
  if (env.NEXT_PUBLIC_TEST_MODE) {
    const data = googleRelatedKeywordsTransformer(
      googleRelatedKeywords as dfsClient.DataforseoLabsGoogleRelatedKeywordsLiveResponseInfo,
    );
    if (data.summary)
      return {
        monthlySearches: data.monthlySearches,
        summary: {
          location: data.summary?.location || 'US',
          keyword: params.keyword,
          volume: Math.random() * 100000,
          cpc: Math.random(),
          ppc: Math.random(),
          score: Math.random() * 100,
        },
        cost: 0,
      };
    else throw new Error('No data found');
  }
  try {
    const task =
      new dfsClient.DataforseoLabsGoogleRelatedKeywordsLiveRequestInfo({
        keyword: params.keyword,
        location_code: params.locationCode,
        language_code: 'en',
        depth: 0,
        limit: 1,
        include_seed_keyword: true,
      });
    const response = await labsClient.googleRelatedKeywordsLive([task]);
    console.log(
      'googleRelatedKeywordsLive response',
      JSON.stringify(response),
      '\n\n',
    );
    const { summary, monthlySearches } =
      googleRelatedKeywordsTransformer(response);
    if (summary) {
      return {
        summary: { ...summary, location: summary.location || 'US' },
        monthlySearches,
        cost: response?.cost ?? 0,
      };
    } else {
      throw new Error('No data found');
    }
  } catch (error) {
    throw new Error(
      parseDataForSEOError(error, 'Error while getting keyword score'),
    );
  }
}

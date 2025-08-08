import * as dfsClient from 'dataforseo-client';

import { KeywordSearchResponse } from '@/schemas/keyword-search/keyword-search';

import { parseDataForSEOError } from '@/lib/dataforseo/error';
import { googleKeywordSuggestions } from '@/constants/dataforseo/data/google-keyword-suggestions';

import { env } from '@/env';
import { googleKeywordSuggestionsTransformer } from '@/transformers/keywords/google-keyword-suggestions';

export async function keywordsSuggestionsController(
  labsClient: dfsClient.DataforseoLabsApi,
  params: {
    keyword: string;
    locationCode: number;
  },
): Promise<{
  suggestions: KeywordSearchResponse['suggestions'];
  cost: number;
}> {
  if (env.NEXT_PUBLIC_TEST_MODE) {
    const suggestions = googleKeywordSuggestionsTransformer(
      googleKeywordSuggestions as dfsClient.IDataforseoLabsGoogleKeywordSuggestionsLiveResponseInfo,
    );
    return { suggestions, cost: 0 };
  }
  try {
    const task =
      new dfsClient.DataforseoLabsGoogleKeywordSuggestionsLiveRequestInfo({
        keyword: params.keyword,
        location_code: params.locationCode,
        include_seed_keyword: true,
        language_code: 'en',
        limit: 8,
      });
    const response = await labsClient.googleKeywordSuggestionsLive([task]);
    console.log(
      'googleKeywordSuggestionsLive response',
      JSON.stringify(response),
      '\n\n',
    );
    const suggestions = googleKeywordSuggestionsTransformer(response);
    return { suggestions, cost: response?.cost ?? 0 };
  } catch (error) {
    throw new Error(
      parseDataForSEOError(error, 'Error while getting keyword suggestions'),
    );
  }
}

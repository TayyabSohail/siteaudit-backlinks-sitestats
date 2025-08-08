import * as dfsClient from 'dataforseo-client';

import {
  KeywordDetailsResponse,
  KeywordSearchFormValues,
} from '@/schemas/keyword-search/keyword-search';

import {
  parseDataForSEOError,
  parseDataForSEOResponseError,
} from '@/lib/dataforseo/error';
import { getRandomInt } from '@/utils/number-functions';
import { googleRankedKeywords } from '@/constants/dataforseo/data/google-ranked-keywords';

import { env } from '@/env';
import { amazonRelatedKeywordsTransformer } from '@/transformers/keywords/amazon-related-keywords';
import { bingRankedKeywordsTransformer } from '@/transformers/keywords/bing-ranked-keywords';
import { bingRelatedKeywordsTransformer } from '@/transformers/keywords/bing-related-keywords';
import { googleKeywordsForSiteTransformer } from '@/transformers/keywords/google-keywords-for-site';
import { googleRankedKeywordsTransformer } from '@/transformers/keywords/google-ranked-keywords';
import { googleRelatedKeywordsTransformer } from '@/transformers/keywords/google-related-keywords';

export async function searchKeywordsController(
  labsClient: dfsClient.DataforseoLabsApi,
  params: KeywordSearchFormValues,
): Promise<{
  keywordData: KeywordDetailsResponse;
  cost: number;
}> {
  try {
    if (env.NEXT_PUBLIC_TEST_MODE) {
      const testData = googleRankedKeywordsTransformer(
        googleRankedKeywords as dfsClient.DataforseoLabsGoogleRankedKeywordsLiveResponseInfo,
      );
      const keywordData = {
        ...testData,
        summary: {
          ...testData.summary,
          keyword: params.keyword,
          ppc: Math.random(),
          cpc: Math.random(),
          score: getRandomInt(0, 100),
          volume: getRandomInt(0, 100000),
        },
      };
      return { keywordData, cost: 0 };
    }
    switch (params.keywordFunction) {
      case 'google_related_keywords': {
        const task =
          new dfsClient.DataforseoLabsGoogleRelatedKeywordsLiveRequestInfo({
            keyword: params.keyword,
            location_code: params.locationCode,
            language_code: 'en',
            depth: params.depth,
            limit: params.limit,
            include_seed_keyword: true,
          });
        const response = await labsClient.googleRelatedKeywordsLive([task]);
        parseDataForSEOResponseError(response);
        console.log(
          'googleRelatedKeywordsLive response',
          JSON.stringify(response),
          '\n\n',
        );
        const keywordData = googleRelatedKeywordsTransformer(response);
        return { keywordData, cost: response?.cost ?? 0 };
      }
      case 'google_keywords_for_site': {
        const task =
          new dfsClient.DataforseoLabsGoogleKeywordsForSiteLiveRequestInfo({
            location_code: params.locationCode,
            language_code: 'en',
            limit: params.limit,
            target: params.keyword,
          });
        const response = await labsClient.googleKeywordsForSiteLive([task]);
        parseDataForSEOResponseError(response);
        console.log(
          'googleKeywordsForSiteLive response',
          JSON.stringify(response),
          '\n\n',
        );
        const keywordData = googleKeywordsForSiteTransformer(response);
        return { keywordData, cost: response?.cost ?? 0 };
      }
      case 'google_ranked_keywords': {
        const task =
          new dfsClient.DataforseoLabsGoogleRankedKeywordsLiveResponseInfo({
            target: params.keyword,
            location_code: 2840,
            language_code: 'en',
            limit: params.limit,
          });
        const response = await labsClient.googleRankedKeywordsLive([task]);
        parseDataForSEOResponseError(response);
        console.log(
          'googleRankedKeywordsLive response',
          JSON.stringify(response),
          '\n\n',
        );
        const keywordData = googleRankedKeywordsTransformer(response);
        return { keywordData, cost: response?.cost ?? 0 };
      }
      case 'bing_related_keywords': {
        const task =
          new dfsClient.DataforseoLabsBingRelatedKeywordsLiveRequestInfo({
            keyword: params.keyword,
            location_code: 2840,
            language_code: 'en',
            depth: params.depth,
            include_seed_keyword: true,
            limit: params.limit,
          });
        const response = await labsClient.bingRelatedKeywordsLive([task]);
        parseDataForSEOResponseError(response);
        console.log(
          'bingRelatedKeywordsLive response',
          JSON.stringify(response),
          '\n\n',
        );
        const keywordData = bingRelatedKeywordsTransformer(response);
        return { keywordData, cost: response?.cost ?? 0 };
      }
      case 'bing_ranked_keywords': {
        const task =
          new dfsClient.DataforseoLabsBingRankedKeywordsLiveRequestInfo({
            target: params.keyword,
            location_code: 2840,
            language_code: 'en',
            limit: params.limit,
          });
        const response = await labsClient.bingRankedKeywordsLive([task]);
        parseDataForSEOResponseError(response);
        console.log(
          'bingRankedKeywordsLive response',
          JSON.stringify(response),
          '\n\n',
        );
        const keywordData = bingRankedKeywordsTransformer(response);
        return { keywordData, cost: response?.cost ?? 0 };
      }
      case 'amazon_related_keywords': {
        const task =
          new dfsClient.DataforseoLabsAmazonRelatedKeywordsLiveRequestInfo({
            keyword: params.keyword,
            location_code: 2840,
            language_code: 'en',
            depth: params.depth,
            include_seed_keyword: true,
            limit: params.limit,
          });
        const response = await labsClient.amazonRelatedKeywordsLive([task]);
        parseDataForSEOResponseError(response);
        console.log(
          'amazonRelatedKeywordsLive response',
          JSON.stringify(response),
          '\n\n',
        );
        const keywordData = amazonRelatedKeywordsTransformer(response);
        return { keywordData, cost: response?.cost ?? 0 };
      }
    }
  } catch (error) {
    throw new Error(
      parseDataForSEOError(error, 'Error while searching keywords scores'),
    );
  }
}

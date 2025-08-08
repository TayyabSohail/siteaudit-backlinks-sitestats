import * as dfsClient from 'dataforseo-client';

import { SearchOperatorData } from '@/schemas/keyword-search/search-operator';

import { parseDataForSEOError } from '@/lib/dataforseo/error';
import { getRandomInt } from '@/utils/number-functions';

import { env } from '@/env';

export async function getSearchOperatorCountController(
  serpClient: dfsClient.SerpApi,
  params: {
    keyword: string;
    locationCode: number;
    searchOperator: string;
  },
): Promise<{ data: SearchOperatorData; cost: number }> {
  if (env.NEXT_PUBLIC_TEST_MODE) {
    const data = { keyword: params.keyword, value: getRandomInt(0, 10000) };
    return { data, cost: 0 };
  }
  try {
    const task = new dfsClient.SerpGoogleOrganicLiveRegularRequestInfo({
      keyword: `${params.searchOperator}:"${params.keyword}"`,
      location_code: params.locationCode,
      language_code: 'en',
    });
    const serpResponse = await serpClient.googleOrganicLiveRegular([task]);
    const value =
      serpResponse?.tasks?.[0]?.result?.[0]?.se_results_count || null;
    const data = { keyword: params.keyword, value };
    return { data, cost: serpResponse?.cost ?? 0 };
  } catch (error) {
    throw new Error(
      parseDataForSEOError(
        error,
        `Error while getting search operator count for ${params.searchOperator}`,
      ),
    );
  }
}

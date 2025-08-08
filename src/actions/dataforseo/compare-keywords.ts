'use server';

import {
  compareKeywordRequestSchema,
  compareKeywordResponseSchema,
} from '@/schemas/keyword-search/compare-keywords';

import { labsActionClient } from '@/lib/server/safe-action';

import { completeSerpAnalysisController } from '@/controller/complete-serp-data';
import { getKeywordScoreController } from '@/controller/score';

export const compareKeywords = labsActionClient
  .schema(compareKeywordRequestSchema)
  .outputSchema(compareKeywordResponseSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { keywords, locationCode } = parsedInput;
    let totalCost = 0;
    try {
      // Use Promise.all to fetch data for all keywords in parallel
      const keywordResults = await Promise.all(
        keywords.map(async (keyword) => {
          // Get score data and SERP data in parallel for each keyword
          const [scoreResponse, serpResponse] = await Promise.all([
            getKeywordScoreController(ctx.labsClient, {
              keyword,
              locationCode,
            }),
            completeSerpAnalysisController(
              ctx.labsClient,
              ctx.serpClient,
              ctx.domdetailerClient,
              {
                keyword,
                locationCode,
              },
            ),
          ]);
          const { monthlySearches, summary, cost: scoreCost } = scoreResponse;
          const { serpData, cost: serpCost } = serpResponse;
          totalCost += scoreCost + serpCost;
          return { summary, monthlySearches, serpData };
        }),
      );
      return { comparedData: keywordResults, cost: totalCost };
    } catch (error) {
      throw new Error('Failed to fetch keywords difficulty', { cause: error });
    }
  });

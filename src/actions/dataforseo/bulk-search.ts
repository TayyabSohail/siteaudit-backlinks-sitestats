'use server';

import { KeywordItem } from '@/schemas/keyword-search/base-keyword';
import {
  bulkSearchRequestSchema,
  bulkSearchResponseSchema,
} from '@/schemas/keyword-search/bulk-search';

import { labsActionClient } from '@/lib/server/safe-action';

import { getBulkDifficultyController } from '@/controller/bulk-search';
import { getKeywordScoreController } from '@/controller/score';

export const getBulkKeywordDifficulty = labsActionClient
  .schema(bulkSearchRequestSchema)
  .outputSchema(bulkSearchResponseSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { keywords, locationCode } = parsedInput;
    try {
      const { cost: firstKeywordCost, ...firstKeywordData } =
        await getKeywordScoreController(ctx.labsClient, {
          keyword: keywords[0],
          locationCode,
        });
      let bulkKeywordData: KeywordItem[] = [];
      let cost = firstKeywordCost;
      if (keywords.length > 1) {
        const bulkDifficultyData = await getBulkDifficultyController(
          ctx.labsClient,
          {
            locationCode,
            keywords: keywords.slice(1),
          },
        );
        bulkKeywordData = bulkDifficultyData.keywordsData;
        cost += bulkDifficultyData.cost;
      }
      bulkKeywordData.push(firstKeywordData.summary);
      return { ...firstKeywordData, keywords: bulkKeywordData, cost };
    } catch (error) {
      throw new Error('Failed to fetch keywords difficulty', { cause: error });
    }
  });

'use server';

import {
  BulkSearchDetailedResponse,
  bulkSearchDetailedResponseSchema,
  bulkSearchRequestSchema,
} from '@/schemas/keyword-search/bulk-search';
import { KeywordSearchFormValues } from '@/schemas/keyword-search/keyword-search';

import { keywordDetailToKeywordsList } from '@/lib/helpers/keyword';
import { labsActionClient } from '@/lib/server/safe-action';

import { completeSerpAnalysisController } from '@/controller/complete-serp-data';
import { searchKeywordsController } from '@/controller/keywords';
import { keywordsSuggestionsController } from '@/controller/suggestions';

export const deepDiveBulkSearch = labsActionClient
  .schema(bulkSearchRequestSchema)
  .outputSchema(bulkSearchDetailedResponseSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { keywords, locationCode } = parsedInput;
    try {
      const detailedKeywords: BulkSearchDetailedResponse['detailedKeywords'] =
        [];

      keywords.forEach(async (keyword) => {
        const params: KeywordSearchFormValues = {
          keywordFunction: 'google_related_keywords',
          keyword,
          locationCode,
          limit: 1,
          depth: 0,
          searchType: 'score',
        };
        const [
          { keywordData, cost: keywordCost },
          { suggestions, cost: suggestionsCost },
          { serpData: serpAnalysis, cost: serpCost },
        ] = await Promise.all([
          searchKeywordsController(ctx.labsClient, params),
          keywordsSuggestionsController(ctx.labsClient, params),
          completeSerpAnalysisController(
            ctx.labsClient,
            ctx.serpClient,
            ctx.domdetailerClient,
            { keyword, locationCode },
          ),
        ]);

        const { keywordsData, keywordsList } =
          keywordDetailToKeywordsList(keywordData);
        const { monthlySearches, summary } = keywordData;

        detailedKeywords.push({
          monthlySearches,
          summary,
          suggestions,
          keywordsList,
          keywordsData,
          serpAnalysis,
          hideLeftPane: false,
          cost: keywordCost + suggestionsCost + serpCost,
        });
      });

      return {
        detailedKeywords,
        cost: detailedKeywords.reduce((acc, curr) => acc + curr.cost, 0),
      };
    } catch (error) {
      throw new Error('Failed to fetch keywords difficulty', { cause: error });
    }
  });

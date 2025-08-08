'use server';

import {
  quickDifficultyRequestSchema,
  QuickDifficultyResponse,
  quickDifficultyResponseSchema,
} from '@/schemas/keyword-search/quick-difficulty';

import { labsActionClient } from '@/lib/server/safe-action';

import { completeSerpAnalysisController } from '@/controller/complete-serp-data';
import { searchKeywordsController } from '@/controller/keywords';
import { keywordsSuggestionsController } from '@/controller/suggestions';

export const searchQuickDifficulty = labsActionClient
  .schema(quickDifficultyRequestSchema)
  .outputSchema(quickDifficultyResponseSchema)
  .action(async ({ parsedInput, ctx }) => {
    try {
      const keywordsList: QuickDifficultyResponse['keywordsList'] = [];
      const { secondaryKeywords, locationCode, primaryKeyword, searchType } =
        parsedInput;
      const allKeywords = [primaryKeyword, ...secondaryKeywords];
      const allKeywordsPromises = allKeywords.map(
        async (keyword) =>
          await searchKeywordsController(ctx.labsClient, {
            keyword,
            locationCode,
            limit: 1,
            depth: 0,
            searchType,
            keywordFunction: 'google_related_keywords',
          }),
      );

      const [
        { keywordData: primaryKeywordData, cost: primaryKeywordCost },
        ...secondaryKeywordsData
      ] = await Promise.all(allKeywordsPromises);
      keywordsList.push(primaryKeywordData.summary);
      keywordsList.push(
        ...secondaryKeywordsData.map((data) => data.keywordData.summary),
      );

      const [
        { suggestions, cost: suggestionsCost },
        { serpData: serpAnalysis, cost: serpAnalysisCost },
      ] = await Promise.all([
        keywordsSuggestionsController(ctx.labsClient, {
          keyword: primaryKeyword,
          locationCode,
        }),
        completeSerpAnalysisController(
          ctx.labsClient,
          ctx.serpClient,
          ctx.domdetailerClient,
          { keyword: primaryKeyword, locationCode },
        ),
      ]);

      return {
        monthlySearches: primaryKeywordData.monthlySearches,
        summary: primaryKeywordData.summary,
        suggestions,
        keywordsList,
        serpAnalysis,
        cost: primaryKeywordCost + suggestionsCost + serpAnalysisCost,
      };
    } catch (error) {
      throw error;
    }
  });

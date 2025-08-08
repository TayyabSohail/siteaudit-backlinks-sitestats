'use server';

import {
  keywordSearchResponseSchemaWithInput,
  searchKeywordRequestSchema,
} from '@/schemas/keyword-search/keyword-search';

import { keywordDetailToKeywordsList } from '@/lib/helpers/keyword';
import { labsActionClient } from '@/lib/server/safe-action';
import { depthOptions } from '@/constants/dataforseo/depth';

import { completeSerpAnalysisController } from '@/controller/complete-serp-data';
import { searchKeywordsController } from '@/controller/keywords';
import { keywordsSuggestionsController } from '@/controller/suggestions';

export const searchKeyword = labsActionClient
  .schema(searchKeywordRequestSchema)
  .outputSchema(keywordSearchResponseSchemaWithInput)
  .action(async ({ parsedInput, ctx }) => {
    try {
      if (
        parsedInput.keywordFunction === 'google_ranked_keywords' ||
        parsedInput.keywordFunction === 'bing_ranked_keywords' ||
        parsedInput.keywordFunction === 'google_keywords_for_site'
      ) {
        const details = await searchKeywordsController(
          ctx.labsClient,
          parsedInput,
        );
        const { keywordsData, keywordsList } = keywordDetailToKeywordsList(
          details.keywordData,
        );
        return {
          suggestions: [],
          keywordsList,
          keywordsData,
          serpAnalysis: [],
          monthlySearches: details.keywordData.monthlySearches,
          summary: details.keywordData.summary,
          hideLeftPane: true,
          input: parsedInput,
          cost: details.cost,
        };
      }
      // * in case of depth, limit is set to the limit of the depth option
      parsedInput.limit =
        depthOptions.find((option) => option.value === parsedInput.depth)
          ?.limit || parsedInput.limit;
      const [
        { keywordData: details, cost: keywordDetailCost },
        { suggestions, cost: suggestionsCost },
        { serpData: serpAnalysis, cost: serpCost },
      ] = await Promise.all([
        searchKeywordsController(ctx.labsClient, parsedInput),
        keywordsSuggestionsController(ctx.labsClient, parsedInput),
        completeSerpAnalysisController(
          ctx.labsClient,
          ctx.serpClient,
          ctx.domdetailerClient,
          {
            keyword: parsedInput.keyword,
            locationCode: parsedInput.locationCode,
          },
        ),
      ]);

      const { keywordsData, keywordsList } =
        keywordDetailToKeywordsList(details);
      // add 1 second delay to simulate a real-time search
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const { monthlySearches, summary } = details;
      return {
        monthlySearches,
        summary,
        suggestions,
        keywordsList,
        keywordsData,
        serpAnalysis,
        hideLeftPane: false,
        input: parsedInput,
        cost: keywordDetailCost + suggestionsCost + serpCost,
      };
    } catch (error) {
      throw error;
    }
  });

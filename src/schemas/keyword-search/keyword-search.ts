import { z } from 'zod';

import { domainOrURLSchema, domainOrWebpageSchema } from '@/schemas/common';

import {
  keywordDataSchema,
  keywordItemSchema,
  keywordSummarySchema,
  monthlySearchesSchema,
} from './base-keyword';
import { serpAnalysisSchema } from './serp-analysis';

const keywordSchema = z.string().nonempty('Keyword is required');

export const searchKeywordRequestSchema = z
  .discriminatedUnion('keywordFunction', [
    // z.object({
    //   keywordFunction: z.literal('google_keywords_suggestion'),
    //   keyword: keywordSchema,
    // }),
    z.object({
      keywordFunction: z.literal('google_related_keywords'),
      keyword: keywordSchema,
      depth: z.coerce.number().min(0).max(5),
    }),
    z.object({
      keywordFunction: z.literal('google_keywords_for_site'),
      keyword: domainOrURLSchema,
    }),
    z.object({
      keywordFunction: z.literal('bing_related_keywords'),
      keyword: keywordSchema,
      depth: z.coerce.number().min(0).max(5),
    }),
    z.object({
      keywordFunction: z.literal('bing_ranked_keywords'),
      keyword: domainOrWebpageSchema,
    }),
    z.object({
      keywordFunction: z.literal('google_ranked_keywords'),
      keyword: domainOrWebpageSchema,
    }),
    z.object({
      keywordFunction: z.literal('amazon_related_keywords'),
      keyword: keywordSchema,
      depth: z.coerce.number().min(0).max(5),
    }),
  ])
  .and(
    z.object({
      locationCode: z.coerce.number(),
      searchType: z.enum(['searchbar', 'score']),
      limit: z.coerce
        .number()
        .min(1, 'Limit must be greater than 0')
        .max(1000, 'Limit must be less than 1000'),
    }),
  );

export const keywordDetailsResponseSchema = z.object({
  monthlySearches: monthlySearchesSchema.array(),
  keywords: keywordItemSchema.array(),
  summary: keywordSummarySchema,
});

export const keywordSearchResponseSchema = z.object({
  // * displayed on monthly trends graph
  monthlySearches: monthlySearchesSchema.array(),
  // * displayed on suggestions card in the bottom
  suggestions: z.string().array(),
  // * displayed on the right keywords table (important for ordering)
  keywordsList: z.string().array(),
  // * displayed on the right keywords table (cell data)
  keywordsData: keywordDataSchema,
  // * displayed in summary card
  summary: keywordSummarySchema,
  // * serp analysis data displayed in left pane tabs
  serpAnalysis: serpAnalysisSchema.array().optional(),
  // * determines whether to show left pane data
  hideLeftPane: z.boolean().optional(),
  // * cost of the request
  cost: z.number(),
});

export const keywordSearchResponseSchemaWithInput =
  keywordSearchResponseSchema.extend({
    input: searchKeywordRequestSchema,
  });

export type KeywordSearchFormValues = z.input<
  typeof searchKeywordRequestSchema
>;
export type KeywordDetailsResponse = z.infer<
  typeof keywordDetailsResponseSchema
>;
export type KeywordSearchResponse = z.infer<typeof keywordSearchResponseSchema>;

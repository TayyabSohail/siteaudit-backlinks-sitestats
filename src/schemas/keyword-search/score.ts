import { z } from 'zod';

import { keywordSummarySchema, monthlySearchesSchema } from './base-keyword';

export const keywordScoreSearchSchema = z.object({
  keyword: z.string(),
  locationCode: z.coerce.number(),
});

export const keywordScoreSummarySchema = keywordSummarySchema.extend({
  location: z.string(),
});

export const keywordScoreSearchResponseSchema = z.object({
  summary: keywordScoreSummarySchema,
  monthlySearches: monthlySearchesSchema.array(),
  cost: z.number(),
});

export type KeywordScoreSearchFormValues = z.infer<
  typeof keywordScoreSearchSchema
>;
export type KeywordScoreSummarySchema = z.infer<
  typeof keywordScoreSummarySchema
>;
export type KeywordScoreSearchResponse = z.infer<
  typeof keywordScoreSearchResponseSchema
>;

import { z } from 'zod';

import { keywordSummarySchema, monthlySearchesSchema } from './base-keyword';
import { serpAnalysisSchema } from './serp-analysis';

const keywordSchema = z.string().nonempty('Keyword is required');

export const quickDifficultySearchbarSchema = z.object({
  locationCode: z.coerce.number(),
  searchType: z.enum(['searchbar', 'score']),
  keyword: keywordSchema,
});
export const quickDifficultyRequestSchema = z.object({
  locationCode: z.coerce.number(),
  searchType: z.enum(['searchbar', 'score']),
  primaryKeyword: keywordSchema,
  secondaryKeywords: keywordSchema.array(),
});

export const quickDifficultyResponseSchema = z.object({
  summary: keywordSummarySchema,
  monthlySearches: monthlySearchesSchema.array(),
  serpAnalysis: serpAnalysisSchema.array().optional(),
  suggestions: z.string().array(),

  keywordsList: keywordSummarySchema.array(),
  cost: z.number(),
});

export type QuickDifficultySearchbar = z.infer<
  typeof quickDifficultySearchbarSchema
>;
export type QuickDifficultyResponse = z.infer<
  typeof quickDifficultyResponseSchema
>;
export type QuickDifficultyRequest = z.infer<
  typeof quickDifficultyRequestSchema
>;

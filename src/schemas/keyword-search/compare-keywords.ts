import z from 'zod';

import { monthlySearchesSchema } from './base-keyword';
import { keywordScoreSummarySchema } from './score';
import { serpAnalysisSchema } from './serp-analysis';

export const compareKeywordRequestSchema = z.object({
  keywords: z.string().array().min(2, 'Please select at least 2 keywords'),
  locationCode: z.coerce.number(),
});

export const comparedKeywordObjectSchema = z.object({
  summary: keywordScoreSummarySchema,
  monthlySearches: monthlySearchesSchema.array(),
  serpData: serpAnalysisSchema.array(),
});

export const comparedKeywordsDataSchema = comparedKeywordObjectSchema.array();

export const compareKeywordResponseSchema = z.object({
  comparedData: comparedKeywordsDataSchema,
  cost: z.number(),
});

export type CompareKeywordRequest = z.infer<typeof compareKeywordRequestSchema>;
export type CompareKeywordData = z.infer<typeof comparedKeywordsDataSchema>;
export type CompareKeywordResponse = z.infer<
  typeof compareKeywordResponseSchema
>;
export type ComparedKeywordData = z.infer<typeof comparedKeywordObjectSchema>;

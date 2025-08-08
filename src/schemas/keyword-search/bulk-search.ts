import { z } from 'zod';

import { keywordItemSchema, monthlySearchesSchema } from './base-keyword';
import { keywordSearchResponseSchema } from './keyword-search';
import { keywordScoreSummarySchema } from './score';

export const bulkSearchRequestSchema = z.object({
  locationCode: z.coerce.number(),
  keywords: z.string().array(),
});

export const bulkSearchResponseSchema = z.object({
  summary: keywordScoreSummarySchema,
  monthlySearches: monthlySearchesSchema.array(),
  keywords: keywordItemSchema.array(),
  cost: z.number(),
});

export const bulkSearchDetailedResponseSchema = z.object({
  detailedKeywords: keywordSearchResponseSchema.array(),
  cost: z.number(),
});

export type BulkSearchRequest = z.infer<typeof bulkSearchRequestSchema>;
export type BulkSearchResponse = z.infer<typeof bulkSearchResponseSchema>;
export type BulkSearchDetailedResponse = z.infer<
  typeof bulkSearchDetailedResponseSchema
>;

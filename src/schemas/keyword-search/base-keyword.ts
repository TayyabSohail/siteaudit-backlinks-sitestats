import { z } from 'zod';

export const monthlySearchesSchema = z.object({
  year: z.number().nullable(),
  month: z.number().nullable(),
  search_volume: z.number().nullable(),
});

export const keywordItemSchema = z.object({
  keyword: z.string(),
  volume: z.number().nullable().optional(),
  cpc: z.number().nullable().optional(),
  ppc: z.number().nullable().optional(),
  score: z.number().nullable().optional(),
  allInUrl: z.number().nullable().optional(),
  allInTitle: z.number().nullable().optional(),
});

export const keywordSummarySchema = z.object({
  keyword: z.string(),
  volume: z.number().nullable().optional(),
  cpc: z.number().nullable().optional(),
  ppc: z.number().nullable().optional(),
  score: z.number().nullable().optional(),
  location: z.string().nullable().optional(),
  allInUrl: z.number().nullable().optional(),
  allInTitle: z.number().nullable().optional(),
});

export const keywordDataSchema = z.record(keywordItemSchema);
export type KeywordData = z.infer<typeof keywordDataSchema>;
export type KeywordSummary = z.infer<typeof keywordSummarySchema>;
export type KeywordMonthlySearches = z.infer<typeof monthlySearchesSchema>;
export type KeywordItem = z.infer<typeof keywordItemSchema>;

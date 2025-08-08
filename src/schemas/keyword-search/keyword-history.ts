import { z } from 'zod';

import {
  keywordSearchResponseSchema,
  searchKeywordRequestSchema,
} from './keyword-search';

export const keywordHistoryItemSchema = keywordSearchResponseSchema.extend({
  updatedAt: z.string().optional(),
  input: searchKeywordRequestSchema,
});

export const keywordHistoryMapSchema = z.record(keywordHistoryItemSchema);

export type KeywordHistoryItem = z.infer<typeof keywordHistoryItemSchema>;
export type KeywordHistoryMap = z.infer<typeof keywordHistoryMapSchema>;

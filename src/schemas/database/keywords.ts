import { z } from 'zod';

import { keywordSummarySchema } from '../keyword-search/base-keyword';
export const addKeywordsSchema = z.object({
  keywords: keywordSummarySchema.array(),
  list_id: z.string().uuid(),
});

export const deleteKeywordsSchema = z.object({
  ids: z.string().array(),
});

export const updateKeywordsSchema = z.object({
  data: keywordSummarySchema.partial().array(),
  locationCode: z.coerce.number(),
});

export const moveKeywordsSchema = z.object({
  ids: z.string().array(),
  listId: z.string().uuid(),
  mode: z.enum(['move', 'copy']),
});

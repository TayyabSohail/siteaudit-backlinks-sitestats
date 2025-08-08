import { z } from 'zod';

import { keywordSummarySchema, monthlySearchesSchema } from './base-keyword';
import { serpAnalysisSchema } from './serp-analysis';

export const deepDiveDataSchem = z.object({
  summary: keywordSummarySchema,
  monthlySearches: monthlySearchesSchema.array().optional(),
  serpAnalysis: serpAnalysisSchema.array().optional(),
});

export type DeepDiveData = z.infer<typeof deepDiveDataSchem>;

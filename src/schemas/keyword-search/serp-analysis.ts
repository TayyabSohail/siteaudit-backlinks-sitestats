import z from 'zod';

export const baseSerpAnalysisSchema = z.object({
  url: z.string(),
  domain: z.string(),
  favicon: z.string(),
  title: z.string(),
});

export const serpRankingTrafficSchema = z.object({
  // * ranking traffic
  urlKeywords: z.number().optional().nullable(),
  urlTraffic: z.number().optional().nullable(),
  domainKeywords: z.number().optional().nullable(),
  domainTraffic: z.number().optional().nullable(),
});

export const domdetailerResponse = z.object({
  // * serp analysis
  pa: z.number().optional().nullable(),
  da: z.number().optional().nullable(),
  doms: z.number().optional().nullable(),
  domsD: z.number().optional().nullable(),
  auth: z.number().optional().nullable(),
  links: z.number().optional().nullable(),
  hasURLs: z.boolean().optional().nullable(),

  // * social
  facebook: z.number().optional().nullable(),
  pinterest: z.number().optional().nullable(),
});

export const partialSerpSchema = baseSerpAnalysisSchema.extend(
  domdetailerResponse.shape,
);

export const serpAnalysisSchema = partialSerpSchema.extend(
  serpRankingTrafficSchema.shape,
);

export const completeSerpAnalysisResponseSchema = z.object({
  cost: z.number(),
  serpData: serpAnalysisSchema.array(),
});

export type BaseSerpAnalysis = z.infer<typeof baseSerpAnalysisSchema>;
export type PartialSerpAnalysis = z.infer<typeof partialSerpSchema>;
export type SerpAnalysis = z.infer<typeof serpAnalysisSchema>;
export type DomDetailerTransformedResponse = z.infer<
  typeof domdetailerResponse
>;
export type RankingTraffic = z.infer<typeof serpRankingTrafficSchema>;
// BaseSerpAnalysis -> PartialSerpAnalysis -> SerpAnalysis
export type SerpAnalysisResponse = z.infer<
  typeof completeSerpAnalysisResponseSchema
>;

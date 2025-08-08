import { z } from 'zod';

export type SearchParams = {
  keyword: string;
  countryCode: string;
};

export const brainstormItemSchema = z.object({
  keyword: z.string(),
});

export const brainstormResponseSchema = z.object({
  google: brainstormItemSchema.array(),
  youtube: brainstormItemSchema.array(),
  bing: brainstormItemSchema.array(),
  yahoo: brainstormItemSchema.array(),
  googleNews: brainstormItemSchema.array(),
  googleProducts: brainstormItemSchema.array(),
});

export const brainstormRequestSchema = z.object({
  keyword: z.string(),
  countryCode: z.string(),
});

export type BrainstormItem = z.infer<typeof brainstormItemSchema>;
export type BrainstormResponse = z.infer<typeof brainstormResponseSchema>;
export type BrainstormRequest = z.infer<typeof brainstormRequestSchema>;

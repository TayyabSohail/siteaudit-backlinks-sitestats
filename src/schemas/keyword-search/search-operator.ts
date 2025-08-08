import { z } from 'zod';

export const searchOperatorSchema = z.enum([
  'allinanchor',
  'allintext',
  'allintitle',
  'allinurl',
  'define',
  'filetype',
  'id',
  'inanchor',
  'info',
  'intext',
  'intitle',
  'inurl',
  'link',
  'site',
]);

export const searchOperatorRequestSchema = z.object({
  keywords: z.string().array(),
  locationCode: z.coerce.number(),
  searchOperator: searchOperatorSchema,
});

export const searchOperatorDataSchema = z.object({
  keyword: z.string(),
  value: z.coerce.number().nullable(),
});

export const searchOperatorResponseSchema = z.object({
  data: searchOperatorDataSchema.array(),
  location: z.string(),
  searchOperator: searchOperatorSchema,
  cost: z.number(),
});

export type SearchOperatorRequest = z.infer<typeof searchOperatorRequestSchema>;

export type SearchOperatorResponse = z.infer<
  typeof searchOperatorResponseSchema
>;
export type SearchOperatorData = z.infer<typeof searchOperatorDataSchema>;

export type SearchOperator = z.infer<typeof searchOperatorSchema>;

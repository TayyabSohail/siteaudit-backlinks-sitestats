import z from 'zod';

export const userMetadataSchema = z
  .object({
    firstName: z.string(),
    lastName: z.string(),
    dataForSeoUsername: z.string(),
    dataForSeoPassword: z.string(),
    domDetailerApiKey: z.string(),
    dataForSeoMinBalance: z.number().optional(),
    domDetailerMinBalance: z.number().optional(),
  })
  .passthrough();

import { z } from 'zod';

export const createListSchema = z.object({
  name: z.string().min(1, 'List name is required'),
  description: z.string(),
});

export const updateListSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  description: z.string().optional(),
});

export const mergeListsSchema = createListSchema.extend({
  listIds: z.string().array(),
});

export const deleteListsSchema = z.object({
  ids: z.string().array(),
});

export type CreateListFormValues = z.infer<typeof createListSchema>;
export type UpdateListFormValues = z.infer<typeof updateListSchema>;

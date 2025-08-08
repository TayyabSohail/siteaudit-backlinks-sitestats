'use server';
import { z } from 'zod';

import { authActionClient } from '@/lib/server/safe-action';

import { env } from '@/env';

const errorLogSchema = z.object({
  error: z.any(),
  input: z.any(),
  response: z.any(),
  action_name: z.string(),
  cost: z.number().optional(),
});

export const createLog = authActionClient
  .schema(errorLogSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    if (env.NEXT_PUBLIC_TEST_MODE) return;
    const { error, cost, ...logData } = parsedInput;
    const { error: createError } = await supabase.from('logs').insert({
      ...logData,
      error: JSON.stringify(error) === '{}' ? null : error,
      total_cost: cost,
    });
    console.log(createError);
    if (createError)
      throw new Error(`Failed to create error log: ${createError.message}`);
  });

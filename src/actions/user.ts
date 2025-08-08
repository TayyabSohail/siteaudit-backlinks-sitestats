'use server';
import { userSettingsSchema } from '@/schemas/settings';

import { authActionClient } from '@/lib/server/safe-action';

export const updateUser = authActionClient
  .schema(userSettingsSchema)
  .action(async ({ ctx: { supabase, authUser }, parsedInput }) => {
    const { error } = await supabase.auth.updateUser({
      data: { ...authUser.user_metadata, ...parsedInput, onboarded: true },
    });
    if (error) throw new Error(error.message);
  });

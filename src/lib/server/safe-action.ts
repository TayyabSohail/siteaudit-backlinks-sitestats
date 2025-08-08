import { createSafeActionClient } from 'next-safe-action';

import { userMetadataSchema } from '@/schemas/user';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import Logger from '@/utils/logger';

import { checkAllCredits } from '@/controller/credits/check-all-credits';
import { env } from '@/env';

import { createDataForSEOClients } from '../dataforseo/client';
import { DomDetailerClient } from '../domdetailer-client';

export const safeActionClient = createSafeActionClient({
  defaultValidationErrorsShape: 'flattened',
  handleServerError: (error) => {
    Logger.error('Error in server action', error);
    return error.message;
  },
});

export const authActionClient = safeActionClient.use(async ({ next }) => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();
  if (error || !authUser) throw new Error('Unauthorized');
  return next({ ctx: { supabase, authUser } });
});

export const labsActionClient = safeActionClient.use(async ({ next }) => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();
  if (error || !authUser) throw new Error(error?.message || 'Unauthorized');
  const { success, data: metadata } = userMetadataSchema.safeParse(
    authUser.user_metadata,
  );
  if (!success) throw new Error('Could not read API keys');
  const { labsClient, serpClient, appendixClient } = createDataForSEOClients(
    metadata.dataForSeoUsername,
    metadata.dataForSeoPassword,
  );
  const domdetailerClient = new DomDetailerClient(
    metadata.domDetailerApiKey,
    `keywords-digger:${metadata.firstName}-${metadata.lastName}`,
  );

  if (!env.NEXT_PUBLIC_TEST_MODE) {
    await checkAllCredits(
      appendixClient,
      domdetailerClient,
      metadata.dataForSeoMinBalance,
      metadata.domDetailerMinBalance,
    );
  }

  return next({
    ctx: { supabase, authUser, labsClient, serpClient, domdetailerClient },
  });
});

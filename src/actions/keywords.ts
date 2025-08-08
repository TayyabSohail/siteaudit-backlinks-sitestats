'use server';

import {
  addKeywordsSchema,
  deleteKeywordsSchema,
  moveKeywordsSchema,
  updateKeywordsSchema,
} from '@/schemas/database/keywords';

import { authActionClient } from '@/lib/server/safe-action';
import { dfsLocations } from '@/constants/dataforseo/locations';

export const addKeywordsToList = authActionClient
  .schema(addKeywordsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { supabase } = ctx;
    const { keywords, list_id } = parsedInput;
    const data = keywords.map((keyword) => ({
      ...keyword,
      locationCode:
        dfsLocations.find((c) => c.countryCode === keyword.location)?.dfsCode ||
        2840,
      list_id,
    }));

    const { error } = await supabase.from('keywords').insert(data);
    if (error) throw new Error(error.message);
  });

export const deleteKeywords = authActionClient
  .schema(deleteKeywordsSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    const { error } = await supabase
      .from('keywords')
      .delete()
      .in('id', parsedInput.ids);
    if (error) throw new Error(error.message);
  });

export const updateKeywords = authActionClient
  .schema(updateKeywordsSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    const updatePromises = parsedInput.data.map((data) => {
      return supabase
        .from('keywords')
        .update(data)
        .eq('keyword', data.keyword!)
        .eq('locationCode', parsedInput.locationCode!);
    });
    await Promise.all(updatePromises);
  });

export const moveKeywords = authActionClient
  .schema(moveKeywordsSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    const { ids, listId, mode } = parsedInput;
    if (mode === 'move') {
      const { error } = await supabase
        .from('keywords')
        .update({ list_id: listId })
        .in('id', ids);
      if (error) throw new Error(error.message);
    } else if (mode === 'copy') {
      const { data: keywords, error } = await supabase
        .from('keywords')
        .select(
          'keyword, volume, cpc, ppc, score, allInTitle, allInUrl, location, locationCode',
        )
        .in('id', ids);
      if (error) throw new Error(error.message);
      const { error: newKeywordsError } = await supabase
        .from('keywords')
        .insert(keywords.map((keyword) => ({ ...keyword, list_id: listId })));
      if (newKeywordsError) throw new Error(newKeywordsError.message);
    }
  });

'use server';

import {
  createListSchema,
  deleteListsSchema,
  mergeListsSchema,
} from '@/schemas/database/lists';

import { authActionClient } from '@/lib/server/safe-action';

export const createList = authActionClient
  .schema(createListSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    const { data, error } = await supabase.from('lists').insert(parsedInput);
    if (error) throw new Error(error.message);
    return data;
  });

export const deleteLists = authActionClient
  .schema(deleteListsSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    const { error } = await supabase
      .from('lists')
      .delete()
      .in('id', parsedInput.ids);
    if (error) throw new Error(error.message);
  });

export const mergeLists = authActionClient
  .schema(mergeListsSchema)
  .action(async ({ parsedInput, ctx: { supabase } }) => {
    // select all keywords from selected lists
    const { data: keywords, error } = await supabase
      .from('keywords')
      .select(
        'keyword, volume, cpc, ppc, score, allInTitle, allInUrl, location, locationCode',
      )
      .in('list_id', parsedInput.listIds);
    console.log('here');
    if (error) throw new Error(error.message);

    // create a new list with the merged keywords
    const { data: newList, error: newListError } = await supabase
      .from('lists')
      .insert({
        name: parsedInput.name,
        description: parsedInput.description,
      })
      .select()
      .single();
    console.log('here 2');
    if (newListError) throw new Error(newListError.message);

    // copy the keywords to the new list
    const { error: copyError } = await supabase.from('keywords').insert(
      keywords.map((keyword) => ({
        ...keyword,
        list_id: newList.id,
      })),
    );
    console.log('here 3');
    if (copyError) throw new Error(copyError.message);
  });

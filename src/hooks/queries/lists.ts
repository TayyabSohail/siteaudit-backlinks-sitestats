import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { authQuery } from '@/lib/client/auth-query';
import { queryKeys } from '@/constants/query-keys';

export const useLists = () => {
  return useQuery({
    queryKey: [queryKeys.keywordLists],
    queryFn: authQuery(async ({ supabase }) => {
      const { data, error } = await supabase
        .from('lists')
        .select('*')
        .order('created_at');

      if (error) throw new Error(error.message);
      return data;
    }),
  });
};

export const useListsView = (searchQuery?: string) => {
  return useQuery({
    queryKey: [queryKeys.keywordLists, searchQuery],
    queryFn: authQuery(async ({ supabase }) => {
      const { data, error } = await supabase
        .from('lists_view')
        .select('*')
        .or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`)
        .order('created_at');
      if (error) throw new Error(error.message);
      return data;
    }),
    placeholderData: keepPreviousData,
  });
};

export const useKeywords = (listId?: string) => {
  return useQuery({
    queryKey: [queryKeys.keywordsTable, listId],
    queryFn: authQuery(async ({ supabase }) => {
      const { data, error } = await supabase
        .from('keywords')
        .select('*')
        .eq('list_id', listId!)
        .order('created_at');
      if (error) throw new Error(error.message);
      return data;
    }),
    placeholderData: keepPreviousData,
    enabled: !!listId,
  });
};

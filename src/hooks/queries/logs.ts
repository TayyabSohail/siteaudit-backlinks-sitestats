import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { authQuery } from '@/lib/client/auth-query';

import type { LogRow } from '@/types/dao';

type GetLogParams = {
  startDate?: string;
  endDate?: string;
  actionName?: string;
  status?: string;
  page?: number;
  pageSize?: number;
};

export const useLogs = (params: GetLogParams = {}) => {
  const {
    startDate,
    endDate,
    actionName,
    status,
    page = 0,
    pageSize = 10,
  } = params;

  return useQuery({
    queryKey: ['logs', startDate, endDate, actionName, status, page, pageSize],
    queryFn: authQuery(async ({ supabase }) => {
      // First, build a query to get the total count
      let countQuery = supabase
        .from('logs')
        .select('*', { count: 'exact', head: true });

      // Apply filters to count query
      if (startDate) {
        countQuery = countQuery.gte('created_at', startDate);
      }

      if (endDate) {
        countQuery = countQuery.lte('created_at', endDate);
      }

      if (actionName) {
        countQuery = countQuery.ilike('action_name', `%${actionName}%`);
      }

      if (status === 'error') {
        countQuery = countQuery.not('error', 'is', null);
      } else if (status === 'success') {
        countQuery = countQuery.is('error', null);
      }

      const { count, error: countError } = await countQuery;

      if (countError) throw new Error(countError.message);

      // Now build the data query with the same filters
      let dataQuery = supabase.from('logs').select('*');

      if (startDate) {
        dataQuery = dataQuery.gte('created_at', startDate);
      }

      if (endDate) {
        dataQuery = dataQuery.lte('created_at', endDate);
      }

      if (actionName) {
        dataQuery = dataQuery.ilike('action_name', `%${actionName}%`);
      }

      if (status === 'error') {
        dataQuery = dataQuery.not('error', 'is', null);
      } else if (status === 'success') {
        dataQuery = dataQuery.is('error', null);
      }

      // Calculate range for pagination
      const from = page * pageSize;
      const to = from + pageSize - 1;

      // Apply pagination and ordering
      const { data, error } = await dataQuery
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw new Error(error.message);

      return {
        data: data as LogRow[],
        count: count || 0,
      };
    }),
    placeholderData: keepPreviousData,
  });
};

'use client';
import { useAction } from 'next-safe-action/hooks';

import { checkSearchOperatorCount } from '@/actions/dataforseo/search-operator-count';
import { createLog } from '@/actions/logs';

import { onError } from '@/lib/show-error-toast';
import { useKeywordSearchStore } from '@/lib/store/keyword-search';

import useLoadingItems from '../use-loading-items';

export const useSearchOperatorForKeywords = () => {
  const { loadingItems, addLoadingItems, removeLoadingItems } =
    useLoadingItems();
  const { addBulkKeywordsScore } = useKeywordSearchStore();
  const action = useAction(checkSearchOperatorCount, {
    onSuccess: ({ data }) => {
      if (!data) return;
      const newKeywordsData = data.data.map(({ keyword, value }) => ({
        keyword,
        ...(data.searchOperator === 'allintitle' && { allInTitle: value }),
        ...(data.searchOperator === 'allinurl' && { allInUrl: value }),
      }));
      addBulkKeywordsScore({
        keywords: newKeywordsData,
        location: data.location,
      });
    },
    onError,
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      createLog({
        response,
        error,
        input,
        action_name: `${input.searchOperator}_search`,
        cost: result.data?.cost,
      });
      removeLoadingItems(
        result.data?.data.map(
          ({ keyword }) => `${result.data?.searchOperator}:${keyword}`,
        ) || [],
      );
    },
    onExecute({ input }) {
      addLoadingItems(
        input.keywords.map((keyword) => `${input.searchOperator}:${keyword}`) ||
          [],
      );
    },
  });

  return { ...action, loadingItems };
};

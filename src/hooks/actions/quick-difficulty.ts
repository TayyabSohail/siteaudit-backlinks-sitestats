'use client';
import { useAction } from 'next-safe-action/hooks';

import { searchQuickDifficulty } from '@/actions/dataforseo/quick-difficulty';
import { createLog } from '@/actions/logs';

import { onError } from '@/lib/show-error-toast';
import { useQuickDifficultyStore } from '@/lib/store/quick-difficulty';

export const useSearchQuickDifficulty = () => {
  const { setActionResult, setActionMetadata, setInput, addKeywordListItems } =
    useQuickDifficultyStore();

  return useAction(searchQuickDifficulty, {
    onError: (error) => {
      onError(error);
      setActionMetadata({ error: error.error });
    },
    onSuccess: ({ data }) => {
      if (!data) return;
      const { keywordsList, ...rest } = data;
      setActionResult(rest);
      addKeywordListItems(keywordsList);
    },
    onExecute: ({ input }) => {
      setInput(input);
      setActionMetadata({ isLoading: true, initialized: true, error: null });
    },
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      createLog({
        response,
        error,
        input,
        action_name: 'quick_difficulty',
        cost: result.data?.cost,
      });
      setActionMetadata({ isLoading: false });
    },
  });
};

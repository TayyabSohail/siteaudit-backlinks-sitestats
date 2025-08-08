'use client';
import { useAction } from 'next-safe-action/hooks';

import { compareKeywords } from '@/actions/dataforseo/compare-keywords';
import { createLog } from '@/actions/logs';

import { onError } from '@/lib/show-error-toast';
import { useComparedKeywordsStore } from '@/lib/store/compared-keywords';

export const useCompareKeywords = () => {
  const { resetActionResult, setActionMetadata, setInput, setOpenModal } =
    useComparedKeywordsStore();
  return useAction(compareKeywords, {
    onError: (error) => {
      console.log('ERROR IN COMPARE KEYWORDS ACTION', error);
      onError(error);
      setActionMetadata({ error: error.error });
    },
    onSuccess: ({ data }) => {
      if (!data) return;
      resetActionResult(data.comparedData);
      setOpenModal(true);
    },
    onExecute: ({ input }) => {
      setInput(input);
      setActionMetadata({ isLoading: true, initialized: true });
    },
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      createLog({
        response,
        error,
        input,
        action_name: 'compare_keywords',
        cost: result.data?.cost,
      });
      setActionMetadata({ isLoading: false });
    },
  });
};

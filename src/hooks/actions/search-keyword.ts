'use client';
import { useAction } from 'next-safe-action/hooks';

import { searchKeyword } from '@/actions/dataforseo/search-keywords';
import { createLog } from '@/actions/logs';

import { onError } from '@/lib/show-error-toast';
import { useKeywordHistoryStore } from '@/lib/store/keyword-history';
import { useKeywordSearchStore } from '@/lib/store/keyword-search';
import { getCountryFromDFSCode } from '@/constants/dataforseo/locations';

export const useSearchKeyword = () => {
  const {
    setActionResult,
    setActionMetadata,
    setInput,
    addBulkKeywordsScore,
    addLoadingItem,
    removeLoadingItem,
  } = useKeywordSearchStore();

  const { addKeywordHistory } = useKeywordHistoryStore();
  return useAction(searchKeyword, {
    onError: (error) => {
      onError(error);
      setActionMetadata({ error: error.error });
    },
    onSuccess: ({ data }) => {
      if (!data) return;
      const location = getCountryFromDFSCode(
        data.input?.locationCode,
      )?.countryCode;
      addKeywordHistory(data);
      if (data.input.searchType === 'searchbar') {
        setActionResult(data);
      } else if (data.input.searchType === 'score') {
        const { keywordsList: _, keywordsData: __, ...rest } = data;
        setActionResult(rest);
        if (data.summary) {
          addBulkKeywordsScore({
            keywords: [data.summary],
            location,
          });
        }
      }
    },
    onExecute: ({ input }) => {
      setInput(input);
      setActionMetadata({ isLoading: true, initialized: true, error: null });
      addLoadingItem(`${input.searchType}:${input.keyword}`);
    },
    onSettled: ({ result, input }) => {
      const { data: response, ...error } = result;
      createLog({
        response,
        error,
        input,
        action_name: 'search_keyword',
        cost: result.data?.cost,
      });
      setActionMetadata({ isLoading: false });
      removeLoadingItem(
        `${result.data?.input?.searchType}:${result.data?.input?.keyword}`,
      );
    },
  });
};

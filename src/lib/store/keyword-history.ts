import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  KeywordHistoryItem,
  KeywordHistoryMap,
} from '@/schemas/keyword-search/keyword-history';
import { KeywordSearchFormValues } from '@/schemas/keyword-search/keyword-search';

interface KeywordHistoryStore {
  keywordHistory: KeywordHistoryMap;

  addKeywordHistory: (data: KeywordHistoryItem) => void;
  getKeywordHistoryData: (key: KeywordSearchFormValues) =>
    | {
        isSearchRecent: false;
        data: KeywordHistoryItem | undefined;
      }
    | {
        isSearchRecent: true;
        data: KeywordHistoryItem;
      };
}

export const useKeywordHistoryStore = create<KeywordHistoryStore>()(
  persist(
    (set, get) => ({
      keywordHistory: {},
      addKeywordHistory: (data) => {
        const key = makeInputKey(data.input);
        set({
          keywordHistory: {
            ...get().keywordHistory,
            [key]: {
              ...data,
              updatedAt: new Date().toISOString(),
            },
          },
        });
      },
      getKeywordHistoryData: (input) => {
        const history = get().keywordHistory;
        const key = makeInputKey(input);
        const data = history[key];
        if (!data) return { isSearchRecent: false, data: undefined };
        const { updatedAt } = data;
        if (!updatedAt) return { isSearchRecent: false, data: undefined };
        const date = new Date(updatedAt);
        const now = new Date();
        const isSearchRecent =
          now.getTime() - date.getTime() < 1000 * 60 * 60 * 24 * 7;
        return { isSearchRecent, data };
      },
    }),
    {
      name: 'keyword-history-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

function makeInputKey(input: KeywordSearchFormValues) {
  const hasDepth =
    input.keywordFunction === 'google_related_keywords' ||
    input.keywordFunction === 'bing_related_keywords' ||
    input.keywordFunction === 'amazon_related_keywords';

  return JSON.stringify({
    k: input.keyword.trim(),
    l: input.locationCode,
    f: input.keywordFunction,
    d: hasDepth && 'depth' in input ? input.depth : undefined,
    li: input.limit,
  });
}

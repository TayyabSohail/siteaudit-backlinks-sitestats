import {
  KeywordData,
  KeywordItem,
  KeywordSummary,
} from '@/schemas/keyword-search/base-keyword';
import type {
  KeywordSearchFormValues,
  KeywordSearchResponse,
} from '@/schemas/keyword-search/keyword-search';

import { createActionStore } from '.';

type BulkKeywordPayload = {
  keywords: KeywordItem[];
  location: string;
};
interface KeywordSearchCustomProps {
  /**
   * This function is used to add keyword summary data for multiple keywords
   * It keeps the existing data and adds the new data for each keyword
   * @param payload The payload containing the new keywords data and location
   * @returns void
   */
  addBulkKeywordsScore: (payload: BulkKeywordPayload) => void;
  getKeywordInfo: (keyword: string, location: string) => KeywordSummary | null;

  loadingItems: string[];
  addLoadingItem: (item: string) => void;
  removeLoadingItem: (item: string) => void;
}

export const useKeywordSearchStore = createActionStore<
  KeywordSearchResponse,
  KeywordSearchFormValues,
  KeywordSearchCustomProps
>('keyword-search', (set, get) => ({
  addBulkKeywordsScore: (payload) =>
    set((prev) => {
      const keywordScoreMap = payload.keywords.reduce((acc, keywordObject) => {
        if (keywordObject) {
          const key = `${keywordObject.keyword}_${payload.location}`;
          const prevData = prev.result?.keywordsData[key] || {};
          acc[key] = { ...prevData, ...keywordObject };
        }
        return acc;
      }, {} as KeywordData);
      const newResult = {
        ...prev.result,
        keywordsData: { ...prev.result?.keywordsData, ...keywordScoreMap },
      } as KeywordSearchResponse;
      console.log('setting result to', newResult);
      return {
        ...prev,
        result: newResult,
      };
    }),
  getKeywordInfo(keyword, location) {
    const keywordsData = get().result?.keywordsData;
    if (keywordsData) return keywordsData[`${keyword}_${location}`];
    return null;
  },
  loadingItems: [],
  addLoadingItem: (item) =>
    set((prev) => ({ ...prev, loadingItems: [...prev.loadingItems, item] })),
  removeLoadingItem: (item) =>
    set((prev) => ({
      ...prev,
      loadingItems: prev.loadingItems.filter((i) => i !== item),
    })),
}));

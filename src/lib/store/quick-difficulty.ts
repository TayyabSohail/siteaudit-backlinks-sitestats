import { KeywordSummary } from '@/schemas/keyword-search/base-keyword';
import {
  QuickDifficultyRequest,
  QuickDifficultyResponse,
} from '@/schemas/keyword-search/quick-difficulty';

import { createActionStore } from '.';

type QuickDifficultyCustomProps = {
  /**
   * This function updates the keyword list item with the given keyword and data.
   * The previous data is merged with the new data.
   * @param keyword The keyword to update
   * @param data The updated data
   * @returns void
   */
  setKeywordListItem: (keyword: string, data: Partial<KeywordSummary>) => void;
  /**
   * This function adds multiple keyword list items to the store.
   * If a keyword already exists, it will be updated with the new data.
   * @param items The items to add
   * @returns void
   */
  addKeywordListItems: (items: KeywordSummary[]) => void;
  /**
   * This function removes multiple keyword list items from the store.
   * @param keyword The keywords to remove
   * @returns void
   */
  removeKeywordListItems: (keyword: string[]) => void;
  /**
   * This function updates the keyword list item data for multiple keywords.
   * The previous data is merged with the new data.
   * @param data An array of keyword and data pairs
   * @returns void
   */
  setKeywordListItems: (data: KeywordSummary[]) => void;
};

export const useQuickDifficultyStore = createActionStore<
  QuickDifficultyResponse,
  QuickDifficultyRequest,
  QuickDifficultyCustomProps
>('quick-difficulty', (set, get) => {
  const setKeywordListItem = (
    keyword: string,
    data: Partial<KeywordSummary>,
  ) => {
    const keywordsList = get().result?.keywordsList || [];
    const index = keywordsList.findIndex((item) => item.keyword === keyword);
    if (index !== -1) {
      const updatedKeywordsList = [...keywordsList];
      updatedKeywordsList[index] = {
        ...updatedKeywordsList[index],
        ...data,
      };
      const prevResult = get().result as QuickDifficultyResponse;
      set({
        result: { ...prevResult, keywordsList: updatedKeywordsList },
      });
    }
  };
  const addKeywordListItems = (items: KeywordSummary[]) => {
    const keywordsList = get().result?.keywordsList || [];

    // Create a map of existing keywords for quick lookup
    const existingKeywordsMap = new Map(
      keywordsList.map((item) => [item.keyword, item]),
    );

    // Process new items, overwriting any existing ones with the same keyword
    items.forEach((newItem) => {
      existingKeywordsMap.set(newItem.keyword, newItem);
    });

    // Convert map back to array
    const updatedKeywordsList = Array.from(existingKeywordsMap.values());

    const prevResult = get().result as QuickDifficultyResponse;
    set({
      result: { ...prevResult, keywordsList: updatedKeywordsList },
    });
  };
  const removeKeywordListItems = (keyword: string[]) => {
    const keywordsList = get().result?.keywordsList || [];
    const updatedKeywordsList = keywordsList.filter(
      (item) => !keyword.includes(item.keyword),
    );
    const prevResult = get().result as QuickDifficultyResponse;
    set({
      result: { ...prevResult, keywordsList: updatedKeywordsList },
    });
  };
  const setKeywordListItems = (data: KeywordSummary[]) => {
    const keywordsList = get().result?.keywordsList || [];
    const keywordMap = keywordsList.reduce(
      (acc, item) => {
        acc[item.keyword] = item;
        return acc;
      },
      {} as Record<string, KeywordSummary>,
    );
    data.forEach((newItem) => {
      const existingItem = keywordMap[newItem.keyword];
      if (existingItem) {
        keywordMap[newItem.keyword] = {
          ...existingItem,
          ...newItem,
        };
      } else keywordMap[newItem.keyword] = newItem;
    });
    const updatedKeywordsList = Object.values(keywordMap);

    const prevResult = get().result as QuickDifficultyResponse;
    set({
      result: { ...prevResult, keywordsList: updatedKeywordsList },
    });
  };

  return {
    setKeywordListItem,
    addKeywordListItems,
    removeKeywordListItems,
    setKeywordListItems,
  };
});

import { KeywordData } from '@/schemas/keyword-search/base-keyword';
import { KeywordDetailsResponse } from '@/schemas/keyword-search/keyword-search';

export function keywordDetailToKeywordsList(details: KeywordDetailsResponse): {
  keywordsList: string[];
  keywordsData: KeywordData;
} {
  const keywordsData = details.keywords.reduce((acc, keyword) => {
    const key = `${keyword.keyword}_${details.summary?.location}`;
    const prevData = acc[key];
    if (!prevData?.score) {
      acc[key] = keyword;
    }
    return acc;
  }, {} as KeywordData);
  return {
    keywordsList: details.keywords.map((keyword) => keyword.keyword),
    keywordsData,
  };
}

export function removeDuplicateKeywords<T extends { keyword: string }>(arr: T[]): T[] {
  const map = new Map<string, T>();
  arr.forEach((item) => {
    if (!map.has(item.keyword)) {
      map.set(item.keyword, item);
    }
  });
  return Array.from(map.values());
}

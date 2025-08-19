import { KeywordItem } from '@/schemas/keyword-search/base-keyword';

// Define the filter state type
export type FilterState = {
  includeWords: string;
  excludeWords: string;
  minVolume: string;
  maxVolume: string;
  minCPC: string;
  maxCPC: string;
  minWords: string;
  maxWords: string;
  minScore: string;
  maxScore: string;
};

/**
 * Parse the include/exclude words string to handle AND/OR logic
 * @param input String with format: word1,word2+word3 (comma for OR, plus for AND)
 * @returns Array of conditions, where each condition is an array of words that must all match (AND)
 */
export function parseKeywordLogic(input: string): string[][] {
  if (!input.trim()) return [];

  // Split by comma (OR operator)
  const orGroups = input
    .split(',')
    .map((group) => group.trim())
    .filter(Boolean);

  // For each OR group, split by plus (AND operator)
  return orGroups.map((group) =>
    group
      .split('+')
      .map((word) => word.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Check if a keyword matches the include words logic
 */
export function matchesIncludeWords(
  keyword: string,
  includeWords: string,
): boolean {
  if (!includeWords.trim()) return true;

  const conditions = parseKeywordLogic(includeWords);
  if (conditions.length === 0) return true;

  const keywordLower = keyword.toLowerCase();

  // OR logic between conditions
  return conditions.some((andGroup) =>
    // AND logic within a group - all words must match
    andGroup.every((word) => keywordLower.includes(word)),
  );
}

/**
 * Check if a keyword matches the exclude words logic
 */
export function matchesExcludeWords(
  keyword: string,
  excludeWords: string,
): boolean {
  if (!excludeWords.trim()) return true;

  const conditions = parseKeywordLogic(excludeWords);
  if (conditions.length === 0) return true;

  const keywordLower = keyword.toLowerCase();

  // If ANY of the OR conditions match, we should exclude this keyword
  // So we return true if NONE of the conditions match
  return !conditions.some((andGroup) =>
    andGroup.every((word) => keywordLower.includes(word)),
  );
}

/**
 * Count the number of words in a keyword
 */
export function countWords(keyword: string): number {
  return keyword.trim().split(/\s+/).length;
}

/**
 * Filter keywords based on all filter criteria
 */
export function filterKeywords(
  keywords: KeywordItem[],
  filters: FilterState,
): KeywordItem[] {
  return keywords.filter((keyword) => filterKeyword(keyword, filters));
}

/**
 * Filter keywords based on all filter criteria
 */
export function filterKeyword(
  keyword: KeywordItem,
  filters: FilterState,
): boolean {
  // Filter by include words
  if (!matchesIncludeWords(keyword.keyword, filters.includeWords)) {
    return false;
  }

  // Filter by exclude words
  if (!matchesExcludeWords(keyword.keyword, filters.excludeWords)) {
    return false;
  }

  // Filter by volume
  const minVolume = filters.minVolume ? Number.parseInt(filters.minVolume) : 0;
  const maxVolume = filters.maxVolume
    ? Number.parseInt(filters.maxVolume)
    : Number.POSITIVE_INFINITY;
  if (keyword.volume !== null && keyword.volume !== undefined) {
    if (keyword.volume < minVolume || keyword.volume > maxVolume) {
      return false;
    }
  }

  // Filter by CPC
  const minCPC = filters.minCPC ? Number.parseFloat(filters.minCPC) : 0;
  const maxCPC = filters.maxCPC
    ? Number.parseFloat(filters.maxCPC)
    : Number.POSITIVE_INFINITY;
  if (keyword.cpc !== null && keyword.cpc !== undefined) {
    if (keyword.cpc < minCPC || keyword.cpc > maxCPC) {
      return false;
    }
  }

  // Filter by word count
  const wordCount = countWords(keyword.keyword);
  const minWords = filters.minWords ? Number.parseInt(filters.minWords) : 1;
  const maxWords = filters.maxWords
    ? Number.parseInt(filters.maxWords)
    : Number.POSITIVE_INFINITY;
  if (wordCount < minWords || wordCount > maxWords) {
    return false;
  }

  // Filter by score
  const minScore = filters.minScore ? Number.parseInt(filters.minScore) : 0;
  const maxScore = filters.maxScore
    ? Number.parseInt(filters.maxScore)
    : Number.POSITIVE_INFINITY;
  if (keyword.score !== null && keyword.score !== undefined) {
    if (keyword.score < minScore || keyword.score > maxScore) {
      return false;
    }
  }

  return true;
}

import {
  comparisonWords,
  localPhrases,
  purchaseWords,
  questionWords,
} from '@/constants/keyword-categories';

// Helper functions to check if a keyword belongs to a category
export function isQuestion(keyword: string): boolean {
  return questionWords.some((word) => keyword.toLowerCase().startsWith(word));
}

export function hasPurchaseIntent(keyword: string): boolean {
  return purchaseWords.some((word) => keyword.toLowerCase().includes(word));
}

export function isComparison(keyword: string): boolean {
  return comparisonWords.some((word) => keyword.toLowerCase().includes(word));
}

export function isLocal(keyword: string): boolean {
  return localPhrases.some((phrase) => keyword.toLowerCase().includes(phrase));
}

export function isLongTail(keyword: string): boolean {
  return keyword.split(' ').length > 5;
}

// Define the filter categories and their detection patterns
export const FILTER_CATEGORIES = {
  ALL: 'All Keywords',
  QUESTIONS: 'Questions',
  PURCHASE_INTENT: 'Purchase Intent',
  COMPARISON: 'Comparison',
  LOCAL: 'Local',
  LONG_TAIL: 'Long Tail',
};

// Define the tooltips for each category
export const CATEGORY_TOOLTIPS = {
  [FILTER_CATEGORIES.ALL]: 'Show all keywords',
  [FILTER_CATEGORIES.QUESTIONS]:
    'Keywords that include phrases like what, how, why, where, when, which, who, whom, whose',
  [FILTER_CATEGORIES.PURCHASE_INTENT]:
    'Keywords that include phrases like buy, purchase, order, shop, buyer, seller, sell',
  [FILTER_CATEGORIES.COMPARISON]:
    'Keywords that include phrases like vs, or, alternative to',
  [FILTER_CATEGORIES.LOCAL]:
    'Keywords that include phrases like near me, in my area',
  [FILTER_CATEGORIES.LONG_TAIL]: 'Keywords that are longer than 5 words',
};

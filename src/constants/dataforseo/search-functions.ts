import { KeywordFunction } from '@/types/dataforseo';

type VisibleFields = {
  depth?: true;
  limit?: true;
  keywordLabel?: 'keyword' | 'domain or website';
};

export const keywordFunctions: KeywordFunction[] = [
  'google_related_keywords',
  // 'google_keywords_suggestion',
  'google_ranked_keywords',
  'google_keywords_for_site',
  'bing_related_keywords',
  'bing_ranked_keywords',
  'amazon_related_keywords',
] as const;

export const groupedKeywordFunctions: Record<string, KeywordFunction[]> = {
  google: [
    'google_related_keywords',
    // 'google_keywords_suggestion',
    'google_keywords_for_site',
    'google_ranked_keywords',
  ],
  bing: ['bing_related_keywords', 'bing_ranked_keywords'],
  amazon: ['amazon_related_keywords'],
};

export function getFunctionFields(
  functionName: KeywordFunction,
): VisibleFields {
  switch (functionName) {
    // case 'google_keywords_suggestion': {
    //   return { keywordLabel: 'keyword' };
    // }
    case 'google_related_keywords': {
      return { depth: true, keywordLabel: 'keyword' };
    }
    case 'google_keywords_for_site': {
      return { keywordLabel: 'domain or website', limit: true };
    }
    case 'google_ranked_keywords': {
      return { keywordLabel: 'domain or website', limit: true };
    }
    case 'bing_related_keywords': {
      return { depth: true, keywordLabel: 'keyword' };
    }
    case 'bing_ranked_keywords': {
      return { keywordLabel: 'domain or website', limit: true };
    }
    case 'amazon_related_keywords': {
      return { depth: true, keywordLabel: 'keyword' };
    }
  }
}

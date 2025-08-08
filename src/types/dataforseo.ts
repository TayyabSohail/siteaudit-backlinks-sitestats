export type KeywordFunction =
  // | 'google_keywords_suggestion'
  | 'google_related_keywords'
  | 'google_ranked_keywords'
  | 'google_keywords_for_site'
  | 'amazon_related_keywords'
  | 'bing_related_keywords'
  | 'bing_ranked_keywords';

export type SearchEngine = 'google' | 'bing' | 'amazon';

export type DFSLocation = {
  name: string;
  dfsCode: number;
  countryCode: string;
  searchEngines: SearchEngine[];
};

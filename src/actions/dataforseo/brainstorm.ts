'use server';

import {
  BrainstormRequest,
  BrainstormResponse,
} from '@/schemas/keyword-search/brainstorm';

import { fetchBingSuggestions } from '@/controller/brainstorm/bing-autosuggest';
import { fetchGoogleSuggestions } from '@/controller/brainstorm/google-autosuggest';
import { fetchYahooSuggestions } from '@/controller/brainstorm/yahoo-autosuggest';

export const brainstormKeyword = async ({
  keyword,
  countryCode,
}: BrainstormRequest) => {
  try {
    if (!keyword.trim()) {
      return {
        google: [],
        youtube: [],
        bing: [],
        yahoo: [],
        googleNews: [],
        googleProducts: [],
      } as BrainstormResponse;
    }

    // Fetch suggestions from all sources concurrently
    const [
      googleResults,
      youtubeResults,
      googleNewsResults,
      googleProductsResults,
      bingResults,
      yahooResults,
    ] = await Promise.all([
      fetchGoogleSuggestions(keyword, countryCode, 'web'),
      fetchGoogleSuggestions(keyword, countryCode, 'youtube'),
      fetchGoogleSuggestions(keyword, countryCode, 'news'),
      fetchGoogleSuggestions(keyword, countryCode, 'products'),
      fetchBingSuggestions(keyword, countryCode),
      fetchYahooSuggestions(keyword),
    ]);

    const results: BrainstormResponse = {
      google: googleResults,
      youtube: youtubeResults,
      bing: bingResults,
      yahoo: yahooResults,
      googleNews: googleNewsResults,
      googleProducts: googleProductsResults,
    };

    return results;
  } catch (error) {
    console.error('Error searching keyword autosuggest:', error);
    throw new Error('Failed to fetch keyword suggestions');
  }
};

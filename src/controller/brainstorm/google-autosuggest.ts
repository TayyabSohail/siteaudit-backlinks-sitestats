import { BrainstormItem } from '@/schemas/keyword-search/brainstorm';

export async function fetchGoogleSuggestions(
  query: string,
  countryCode: string,
  endpoint: 'youtube' | 'web' | 'news' | 'products',
): Promise<BrainstormItem[]> {
  try {
    let dsParam = '';
    switch (endpoint) {
      case 'youtube':
        dsParam = '&ds=yt';
        break;
      case 'news':
        dsParam = '&ds=n';
        break;
      case 'products':
        dsParam = '&ds=sh';
        break;
    }

    const response = await fetch(
      `http://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(
        query,
      )}&gl=${countryCode}&hl=en${dsParam}&output=toolbar`,
    );

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const data = await response.json();

    // Both Google and YouTube return an array where the second element contains the suggestions
    if (Array.isArray(data) && data.length > 1 && Array.isArray(data[1])) {
      return data[1].slice(0, 10).map((keyword: string) => ({ keyword }));
    }

    return [];
  } catch (error) {
    console.error(`Error fetching google ${endpoint} suggestions:`, error);
    return [];
  }
}

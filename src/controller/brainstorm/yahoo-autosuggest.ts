import { BrainstormItem } from '@/schemas/keyword-search/brainstorm';

export async function fetchYahooSuggestions(
  query: string,
): Promise<BrainstormItem[]> {
  try {
    const response = await fetch(
      `http://sugg.search.yahoo.net/sg/?output=json&nresults=10&command=${encodeURIComponent(query)}`,
    );

    if (!response.ok) {
      throw new Error(`Yahoo API responded with status: ${response.status}`);
    }

    const data = await response.json();

    if (data?.gossip?.results && Array.isArray(data.gossip.results)) {
      return (
        data.gossip.results
          .slice(0, 10)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((item: any) => ({ keyword: item.key }))
      );
    }

    return [];
  } catch (error) {
    console.error('Error fetching Yahoo suggestions:', error);
    return [];
  }
}

import { XMLParser } from 'fast-xml-parser';

import { BrainstormItem } from '@/schemas/keyword-search/brainstorm';

export async function fetchBingSuggestions(
  query: string,
  countryCode: string,
): Promise<BrainstormItem[]> {
  try {
    const response = await fetch(
      `https://api.bing.com/qsml.aspx?Market=en-${countryCode}&query=${encodeURIComponent(query)}`,
    );

    if (!response.ok) {
      throw new Error(`Bing API responded with status: ${response.status}`);
    }

    const xmlData = await response.text();

    // Parse XML response
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
    });

    const result = parser.parse(xmlData);

    if (
      result?.SearchSuggestion?.Section?.Item &&
      Array.isArray(result.SearchSuggestion.Section.Item)
    ) {
      return result.SearchSuggestion.Section.Item.slice(0, 10).map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (item: any) => ({ keyword: item.Text }),
      );
    } else if (
      result?.SearchSuggestion?.Section?.Item &&
      typeof result.SearchSuggestion.Section.Item === 'object'
    ) {
      // Handle case where there's only one suggestion
      return [{ keyword: result.SearchSuggestion.Section.Item.Text }];
    }

    return [];
  } catch (error) {
    console.error('Error fetching Bing suggestions:', error);
    return [];
  }
}

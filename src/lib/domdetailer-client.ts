import {
  BaseSerpAnalysis,
  DomDetailerTransformedResponse,
  SerpAnalysis,
} from '@/schemas/keyword-search/serp-analysis';

import {
  DomDetailerMajesticChoice,
  DomDetailerResponse,
} from '@/types/domdetailer';

/**
 * DomDetailer API client for domain checking and credits checking
 */
export class DomDetailerClient {
  private apiKey: string;
  private appName: string;
  private baseUrl = 'http://domdetailer.com/api';

  /**
   * Creates a new DomDetailer client
   * @param apiKey - The API key for authentication
   * @param appName - The app name for the API request
   */
  constructor(apiKey: string, appName: string) {
    this.apiKey = apiKey;
    this.appName = appName;
  }

  /**
   * Checks the domain details
   * @param domainName - The domain to check
   * @param majesticChoice - The majestic choice parameter (default: "asis")
   * @returns Promise with the domain details
   */
  async checkDomain(
    domainName: string,
    majesticChoice: DomDetailerMajesticChoice = 'asis',
  ): Promise<DomDetailerResponse> {
    const url = new URL(`${this.baseUrl}/checkDomain.php`);

    // Add query parameters
    url.searchParams.append('domain', domainName);
    url.searchParams.append('app', this.appName);
    url.searchParams.append('apikey', this.apiKey);
    url.searchParams.append('majesticChoice', majesticChoice);

    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data: DomDetailerResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error checking domain:', error);
      throw error;
    }
  }

  /**
   * Checks the available credits
   * @returns Promise with the number of credits left
   */
  async checkCredits(): Promise<number> {
    const url = new URL(`${this.baseUrl}/checkBalance.php`);

    // Add query parameters
    url.searchParams.append('app', this.appName);
    url.searchParams.append('apikey', this.apiKey);

    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      // The response is in the format ["UnitsLeft","92921"]
      const data = await response.json();

      if (Array.isArray(data) && data.length >= 2 && data[0] === 'UnitsLeft') {
        return parseInt(data[1]);
      } else {
        throw new Error('Unexpected response format from credits check');
      }
    } catch (error) {
      console.error('Error checking credits:', error);
      throw error;
    }
  }

  /**
   * Transforms the domain details to the required format
   * @param data - The domain details response
   * @returns The transformed data in SerpAnalysis format
   */
  dataTransformer(data: DomDetailerResponse): DomDetailerTransformedResponse {
    return {
      // SERP analysis
      pa: data.mozPA ? parseInt(data.mozPA) : undefined, // Moz Page Authority
      da: data.mozDA ? parseInt(data.mozDA) : undefined, // Moz Domain Authority
      doms: data.majesticRefDomains
        ? parseInt(data.majesticRefDomains)
        : undefined, // Amount of Unique Linking Domains to the Url
      domsD: data.majesticRefSubnets
        ? parseInt(data.majesticRefSubnets)
        : undefined, // Changed: Amount of Unique Linking Domains to the entire domain
      auth: data.majesticCF ? parseInt(data.majesticCF) : undefined, // Changed: External Do Follow Authority Links
      links: data.mozLinks ? parseInt(data.mozLinks) : undefined, // Changed back to mozLinks: Total Number of Backlinks
      hasURLs: data.majesticLinks
        ? parseInt(data.majesticLinks) > 0
        : undefined, // Based on if there are any Majestic links

      // Social
      facebook: data.FB_shares ? parseInt(data.FB_shares) : undefined,
      pinterest: data.pinterest_pins
        ? parseInt(data.pinterest_pins)
        : undefined,
    };
  }

  /**
   * Processes multiple domains and returns transformed data for each
   * @param partialSerpData - Array of BaseSerpAnalysis objects containing domains to process
   * @param majesticChoice - The majestic choice parameter (default: "asis")
   * @returns Promise with an array of SerpAnalysis objects
   */
  async processDomains(
    partialSerpData: BaseSerpAnalysis[],
    majesticChoice: DomDetailerMajesticChoice = 'asis',
  ): Promise<SerpAnalysis[]> {
    // Create an array of promises for each domain check
    const domainPromises = partialSerpData.map(async (data) => {
      try {
        const domainData = await this.checkDomain(data.domain, majesticChoice);
        const processedData = this.dataTransformer(domainData);
        return {
          ...data,
          ...processedData,
        };
      } catch (error) {
        console.error(`Error processing domain ${data.domain}:`, error);
        // Return the original data without the transformed data
        return { ...data };
      }
    });

    // Wait for all promises to resolve
    const results = await Promise.all(domainPromises);
    return results;
  }
}

// Example usage
// const client = new DomDetailerClient("YOUR_API_KEY", "YOUR_APP_NAME");
//
// // Check credits
// client.checkCredits()
//   .then(credits => console.log(`Credits left: ${credits}`))
//   .catch(error => console.error("Error checking credits:", error));
//
// // Check a single domain
// client.checkDomain("example.com")
//   .then(data => console.log(client.transformDomainDetails(data)))
//   .catch(error => console.error("Error checking domain:", error));
//
// // Process multiple domains
// client.processDomains(["example.com", "google.com"])
//   .then(results => console.log(results))
//   .catch(error => console.error("Error processing domains:", error));

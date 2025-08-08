import * as client from 'dataforseo-client';

import { env } from '@/env';

export function createDataForSEOClients(username: string, password: string) {
  const authFetch = createAuthenticatedFetch(username, password);
  const baseURL = env.NEXT_PUBLIC_SANDBOX_ENABLED
    ? 'https://sandbox.dataforseo.com'
    : 'https://api.dataforseo.com';

  const labsClient = new client.DataforseoLabsApi(baseURL, {
    fetch: authFetch,
  });
  const appendixClient = new client.AppendixApi(baseURL, { fetch: authFetch });
  const serpClient = new client.SerpApi(baseURL, { fetch: authFetch });
  return { labsClient, serpClient, appendixClient };
}

function createAuthenticatedFetch(username: string, password: string) {
  return (url: RequestInfo, init?: RequestInit): Promise<Response> => {
    const token = Buffer.from(`${username}:${password}`).toString('base64');
    const authHeader = { Authorization: `Basic ${token}` };

    const newInit: RequestInit = {
      ...init,
      headers: {
        ...init?.headers,
        ...authHeader,
      },
    };

    return fetch(url, newInit);
  };
}

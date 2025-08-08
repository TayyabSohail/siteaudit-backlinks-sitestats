import { createDataForSEOClients } from '@/lib/dataforseo/client';
import { parseDataForSEOError } from '@/lib/dataforseo/error';

export const checkDataForSEOCredits = async (
  username: string,
  password: string,
) => {
  try {
    const { appendixClient } = createDataForSEOClients(username, password);
    const response = await appendixClient.userData();
    console.log(response);
    const balance = response?.tasks?.[0]?.result?.[0]?.money?.balance;
    if (!balance) throw new Error('Invalid DataForSEO API key');
    return balance;
  } catch (error) {
    throw new Error(
      parseDataForSEOError(
        error,
        'Your DataForSEO account is not configured correctly ',
      ),
    );
  }
};

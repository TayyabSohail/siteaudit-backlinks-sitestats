import * as dfsClient from 'dataforseo-client';

import { parseDataForSEOError } from '@/lib/dataforseo/error';
import { DomDetailerClient } from '@/lib/domdetailer-client';
import { formatCurrency, formatNumber } from '@/utils/number-functions';

export const checkAllCredits = async (
  appendixClient: dfsClient.AppendixApi,
  domdetailerClient: DomDetailerClient,
  minDataForSEOBalanceRequired: number = 0.1,
  minDomDetailerBalanceRequired: number = 5,
) => {
  try {
    const response = await appendixClient.userData();
    const balance = response?.tasks?.[0]?.result?.[0]?.money?.balance || 0;
    if (balance < minDataForSEOBalanceRequired) {
      throw new Error(
        `You have less than ${formatCurrency(minDataForSEOBalanceRequired, 2)} balance in your DataForSEO account.
       Please add more balance or change your minimum balance requirement to continue. Remaining balance: ${formatCurrency(balance, 4)}`,
      );
    }
  } catch (error) {
    throw new Error(
      parseDataForSEOError(
        error,
        'Your DataForSEO account is not configured correctly ',
      ),
    );
  }

  try {
    const credits = await domdetailerClient.checkCredits();
    if (credits < minDomDetailerBalanceRequired) {
      throw new Error(
        `You have less than ${formatNumber(minDomDetailerBalanceRequired)} credits in your DomDetailer account.
       Please buy more credits or change your minimum credits requirement to continue. Remaining credits: ${formatNumber(credits)}`,
      );
    }
  } catch (error) {
    console.log(
      'Error while checking DomDetailer credits',
      JSON.stringify(error),
    );
    throw new Error('Your DomDetailer account is not configured correctly ');
  }
};

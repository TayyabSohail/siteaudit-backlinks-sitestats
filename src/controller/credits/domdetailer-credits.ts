import { DomDetailerClient } from '@/lib/domdetailer-client';

export const checkDomDetailerCredits = async (apiKey: string) => {
  const domdetailerClient = new DomDetailerClient(
    apiKey,
    'keywords-digger:credits-check',
  );
  const credits = await domdetailerClient.checkCredits();
  if(!credits) throw new Error('Invalid DomDetailer API key');
  return credits;
};

import * as dfsClient from 'dataforseo-client';

import {
  SerpAnalysis,
  SerpAnalysisResponse,
} from '@/schemas/keyword-search/serp-analysis';

import { parseDataForSEOError } from '@/lib/dataforseo/error';
import { DomDetailerClient } from '@/lib/domdetailer-client';

import { env } from '@/env';
import { googleOrganicSerpTransformer } from '@/transformers/serp/google-organic-serp';

export async function serpAnalysisController(
  serpClient: dfsClient.SerpApi,
  domdetailerClient: DomDetailerClient,
  params: { keyword: string; locationCode: number },
): Promise<SerpAnalysisResponse> {
  if (env.NEXT_PUBLIC_TEST_MODE) {
    return { serpData: testdata, cost: 0 };
  }
  try {
    const task = new dfsClient.SerpGoogleOrganicLiveRegularRequestInfo({
      keyword: params.keyword,
      location_code: params.locationCode,
      language_code: 'en',
    });
    const serpResponse = await serpClient.googleOrganicLiveRegular([task]);
    console.log(
      'googleOrganicLiveRegular serpResponse',
      JSON.stringify(serpResponse),
      '\n\n',
    );
    // !MAX 10 WEBSITES
    const baseSerpData = googleOrganicSerpTransformer(serpResponse).slice(
      0,
      10,
    );
    const serpData = await domdetailerClient.processDomains(
      baseSerpData,
      'asis',
    );
    return { serpData, cost: serpResponse?.cost ?? 0 };
  } catch (error) {
    throw new Error(parseDataForSEOError(error, 'Error in SERP analysis'));
  }
}

const testdata: SerpAnalysis[] = [
  {
    domain: 'pk.linkedin.com',
    url: 'https://pk.linkedin.com/in/muhammad-ali-abbas-3966711b9',
    favicon: 'https://www.google.com/s2/favicons?domain=pk.linkedin.com&sz=64',
    title: 'Muhammad Ali Abbas - Co-Founder - Bitsmiths Studio',
    pa: 79,
    da: 99,
    doms: 8365,
    domsD: 3410,
    auth: 48,
    links: 169794,
    hasURLs: true,
    facebook: 1585,
    pinterest: 0,
  },
  {
    domain: 'github.com',
    url: 'https://github.com/abbassays',
    favicon: 'https://www.google.com/s2/favicons?domain=github.com&sz=64',
    title: 'Ali Abbas abbassays',
    pa: 93,
    da: 96,
    doms: 1652305,
    domsD: 231396,
    auth: 94,
    links: 53172666,
    hasURLs: true,
    facebook: 593867,
    pinterest: 4,
  },
  {
    domain: 'www.signalhire.com',
    url: 'https://www.signalhire.com/companies/bitsmiths-studio',
    favicon:
      'https://www.google.com/s2/favicons?domain=www.signalhire.com&sz=64',
    title: 'Bitsmiths Studio Overview | SignalHire Company Profile',
    pa: 54,
    da: 43,
    doms: 3977,
    domsD: 2297,
    auth: 30,
    links: 261404,
    hasURLs: true,
    facebook: 3203,
    pinterest: 0,
  },
  {
    domain: 'www.linkedin.com',
    url: 'https://www.linkedin.com/pub/dir/Muhammad+Ali/Abbas',
    favicon: 'https://www.google.com/s2/favicons?domain=www.linkedin.com&sz=64',
    title: '100+ "Muhammad Ali Abbas" profiles',
    pa: 100,
    da: 99,
    doms: 8342922,
    domsD: 332257,
    auth: 95,
    links: 657607297,
    hasURLs: true,
    facebook: 2568727,
    pinterest: 35,
  },
  {
    domain: 'www.hrtechnologyeurope.com',
    url: 'https://www.hrtechnologyeurope.com/speakers/syed-ali-abbas',
    favicon:
      'https://www.google.com/s2/favicons?domain=www.hrtechnologyeurope.com&sz=64',
    title: 'Syed Ali Abbas - Speakers',
    pa: 28,
    da: 25,
    doms: 55,
    domsD: 48,
    auth: 32,
    links: 1128,
    hasURLs: true,
    facebook: 0,
    pinterest: 0,
  },
  {
    domain: 'www.signalhire.com',
    url: 'https://www.signalhire.com/profiles/muhammad-subhan-abbas/222763770',
    favicon:
      'https://www.google.com/s2/favicons?domain=www.signalhire.com&sz=64',
    title: "Muhammad Subhan Abbas's email & phone number",
    pa: 54,
    da: 43,
    doms: 3977,
    domsD: 2297,
    auth: 30,
    links: 261404,
    hasURLs: true,
    facebook: 3203,
    pinterest: 0,
  },
  {
    domain: 'www.instagram.com',
    url: 'https://www.instagram.com/ali_abbas_the_cre8or/',
    favicon:
      'https://www.google.com/s2/favicons?domain=www.instagram.com&sz=64',
    title: 'Ali Abbas (@ali_abbas_the_cre8or)',
    pa: 100,
    da: 94,
    doms: 14266148,
    domsD: 362245,
    auth: 97,
    links: 1459980909,
    hasURLs: true,
    facebook: 358678379,
    pinterest: 81,
  },
  {
    domain: 'seecs.nust.edu.pk',
    url: 'https://seecs.nust.edu.pk/wp-content/uploads/2021/04/GB-BSCS-2024-updated.pdf',
    favicon:
      'https://www.google.com/s2/favicons?domain=seecs.nust.edu.pk&sz=64',
    title: 'BSCS - Graduate Profile Booklet 2024',
    pa: 47,
    da: 51,
    doms: 67,
    domsD: 62,
    auth: 17,
    links: 31741,
    hasURLs: true,
    facebook: 543,
    pinterest: 0,
  },
  {
    domain: 'www.viit.ac.in',
    url: 'https://www.viit.ac.in/images/Quality/NAAC/NAAC-Data/Student-Internship-Data/Student-List_Internships-and-Projects.pdf',
    favicon: 'https://www.google.com/s2/favicons?domain=www.viit.ac.in&sz=64',
    title: 'Student List - Internship and Project',
    pa: 39,
    da: 31,
    doms: 303,
    domsD: 156,
    auth: 21,
    links: 24557,
    hasURLs: true,
    facebook: 661,
    pinterest: 0,
  },
  {
    domain: 'www.scribd.com',
    url: 'https://www.scribd.com/document/794257321/farm-land-leads-compress-1-299',
    favicon: 'https://www.google.com/s2/favicons?domain=www.scribd.com&sz=64',
    title: 'Farm Land Leads - Compress 1 299 | PDF | Tamil Cinema',
    pa: 81,
    da: 94,
    doms: 128260,
    domsD: 35131,
    auth: 57,
    links: 7248721,
    hasURLs: true,
    facebook: 138139,
    pinterest: 2,
  },
];

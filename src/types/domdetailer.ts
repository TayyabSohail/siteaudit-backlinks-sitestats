// Types for the API response
export interface DomDetailerResponse {
  domain: string;
  domainAsEntered: string;
  mozLinks: string;
  mozPA: string;
  mozDA: string;
  mozRank: string;
  mozTrust: string;
  mozSpam: string;
  majesticStatReturned: string;
  FB_comments: string;
  FB_shares: string;
  stumbles: string;
  pinterest_pins: string;
  majesticLinks: string;
  majesticRefDomains: string;
  majesticRefEDU: string;
  majesticRefGov: string;
  majesticRefSubnets: string;
  majesticIPs: string;
  majesticCF: string;
  majesticTTF0Name: string;
  majesticTTF0Value: string;
  majesticTTF1Name: string;
  majesticTTF1Value: string;
  majesticTTF2Name: string;
  majesticTTF2Value: string;
  majesticTF: string;
}

export interface DomDetailerCreditsResponse {
  UnitsLeft: string;
}

export type DomDetailerMajesticChoice = 'url' | 'root' | 'subdomain' | 'asis';

export type SerpStats = {
  lowest: {
    pa: number;
    da: number;
    doms: number;
    domsD: number;
    auth: number;
    links: number;
    linksScore: number;
  };
  average: {
    pa: number;
    da: number;
    doms: number;
    domsD: number;
    auth: number;
    links: number;
    requiredLinkingDomains: number;
  };
};

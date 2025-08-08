import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import { SerpStats } from '@/types/serp';

export function getSummedStats(serp: SerpAnalysis[]): SerpStats {
  return {
    lowest: {
      pa: Math.min(...serp.map((s) => s.pa || 0)),
      da: Math.min(...serp.map((s) => s.da || 0)),
      doms: Math.min(...serp.map((s) => s.doms || 0)),
      domsD: Math.min(...serp.map((s) => s.domsD || 0)),
      auth: Math.min(...serp.map((s) => s.auth || 0)),
      links: Math.min(...serp.map((s) => s.links || 0)),
      // linksScore:Math.min(...serp.map(s => s.linksScore||0)),
      linksScore: 0,
    },
    average: {
      pa: Math.round(
        serp.reduce((acc, s) => acc + (s.pa || 0), 0) / serp.length,
      ),
      da: Math.round(
        serp.reduce((acc, s) => acc + (s.da || 0), 0) / serp.length,
      ),
      doms: Math.round(
        serp.reduce((acc, s) => acc + (s.doms || 0), 0) / serp.length,
      ),
      domsD: Math.round(
        serp.reduce((acc, s) => acc + (s.domsD || 0), 0) / serp.length,
      ),
      auth: Math.round(
        serp.reduce((acc, s) => acc + (s.auth || 0), 0) / serp.length,
      ),
      links: Math.round(
        serp.reduce((acc, s) => acc + (s.links || 0), 0) / serp.length,
      ),
      requiredLinkingDomains: 0,
    },
  };
}

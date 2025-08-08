'use client';

import { SerpAnalysis } from '@/schemas/keyword-search/serp-analysis';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { RankingTrafficTable } from './ranking-traffic/ranking-traffic-table';
import { SerpAnalysisTable } from './serp-analysis/serp-analysis-table';
import { SocialMetricsTable } from './social/social-table';
type SerpTabsProps = {
  serpAnalysisData: SerpAnalysis[];
};
export function SerpTabs({ serpAnalysisData }: SerpTabsProps) {
  return (
    <Tabs
      defaultValue='serp_analysis'
      className='w-full rounded-lg border bg-background'
    >
      <div className='p-4'>
        <TabsList className='grid w-full grid-cols-3 rounded-full bg-muted p-1 dark:bg-foreground/10 sm:w-fit'>
          <TabsTrigger
            value='serp_analysis'
            className='rounded-full px-2 py-1.5 text-xs data-[state=active]:bg-background sm:px-4 sm:text-sm'
          >
            SERP Analysis
          </TabsTrigger>
          <TabsTrigger
            value='rankings_and_traffic'
            className='rounded-full px-2 py-1.5 text-xs data-[state=active]:bg-background sm:px-4 sm:text-sm'
          >
            Rankings/Traffic
          </TabsTrigger>
          <TabsTrigger
            value='social'
            className='rounded-full px-2 py-1.5 text-xs data-[state=active]:bg-background sm:px-4 sm:text-sm'
          >
            Social
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value='serp_analysis'>
        <SerpAnalysisTable serpAnalysisData={serpAnalysisData} />
      </TabsContent>

      <TabsContent value='rankings_and_traffic'>
        <RankingTrafficTable serpAnalysisData={serpAnalysisData} />
      </TabsContent>

      <TabsContent value='social'>
        <SocialMetricsTable serpAnalysisData={serpAnalysisData} />
      </TabsContent>
    </Tabs>
  );
}

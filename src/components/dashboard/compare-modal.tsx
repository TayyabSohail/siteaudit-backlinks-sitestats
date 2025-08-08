'use client';

import { SerpAnalysisTable } from '@/components/keyword-research/serp/serp-analysis/serp-analysis-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { useComparedKeywordsStore } from '@/lib/store/compared-keywords';

import { KeywordSummary } from './keyword-summary';
import { SearchTrends } from './search-trends';

export function CompareModal() {
  const { openModal, setOpenModal, result } = useComparedKeywordsStore();
  const selectedKeywords = result || [];
  return (
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogContent className='max-h-[90vh] w-full overflow-y-auto p-4 pb-10 sm:p-6 md:max-h-[80vh] md:max-w-[95vw] lg:max-w-[1200px]'>
        <DialogHeader className='mb-4'>
          <DialogTitle className='text-lg sm:text-xl'>
            Compare Keywords
          </DialogTitle>
        </DialogHeader>
        <div className='flex flex-col space-y-6 sm:space-y-8 md:space-y-10'>
          {Array.isArray(selectedKeywords) &&
            selectedKeywords.map((keyword, i) => (
              <div key={i} className='space-y-3 sm:space-y-4'>
                <h3 className='text-lg font-semibold'>
                  {keyword.summary.keyword}
                </h3>
                <KeywordSummary summary={keyword.summary} />
                <SearchTrends monthlySearches={keyword.monthlySearches} />
                <SerpAnalysisTable serpAnalysisData={keyword.serpData} />
                {i < selectedKeywords.length - 1 && (
                  <div className='w-full border-b border-gray-200 pt-4 sm:pt-6'></div>
                )}
              </div>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

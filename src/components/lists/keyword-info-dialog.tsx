import React from 'react';

import { KeywordSummary } from '../dashboard/keyword-summary';
import { SearchTrends } from '../dashboard/search-trends';
import { SerpAnalysisTable } from '../keyword-research/serp/serp-analysis/serp-analysis-table';

type KeywordInfoDialogProps = {
  info: KeywordInfo;
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
};

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { KeywordInfo } from './keywords-table';

const KeywordInfoDialog = ({
  info,
  openModal,
  setOpenModal,
}: KeywordInfoDialogProps) => {
  if (!info) return null;
  return (
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogContent className='max-h-[90vh] w-full overflow-y-auto p-4 pb-10 sm:p-6 md:max-h-[80vh] md:max-w-[95vw] lg:max-w-[1200px]'>
        <DialogHeader className='mb-4'>
          <DialogTitle className='text-lg sm:text-xl'>
            Keyword Info: {info.summary.keyword}
          </DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          <KeywordSummary summary={info.summary} />
          <SearchTrends monthlySearches={info.monthlySearches} />
          <SerpAnalysisTable serpAnalysisData={info.serpAnalysis} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default KeywordInfoDialog;

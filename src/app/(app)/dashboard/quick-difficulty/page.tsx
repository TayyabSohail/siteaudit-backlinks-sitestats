import { Metadata } from 'next';
import { Suspense } from 'react';

import { Navbar } from '@/components/common/navbar';
import { QuickDifficultyLeftPane } from '@/components/quick-difficulty/left-pane';
import QuickDifficultySearchbar from '@/components/quick-difficulty/quick-difficulty-searchbar';
import { QuickDifficultyKeywordsTable } from '@/components/quick-difficulty/quick-difficulty-table';

export const metadata: Metadata = {
  title: 'Quick Difficulty',
  description: 'Search keyword difficulty for multiple keywords',
};


export default function QuickDifficultyPage() {
  return (
    <div className='relative flex flex-col md:overflow-hidden xl:h-screen'>
      <Navbar />
      <div className='flex-1'>
        <Suspense>
          <div className='h-full flex-1'>
            <QuickDifficultySearchbar />
            <main className='flex h-full flex-col bg-neutral-50 dark:bg-neutral-900 xl:max-h-[calc(100vh-120px)] xl:flex-row xl:items-stretch'>
              <div className='no-scrollbar w-full flex-1 overflow-auto p-6 xl:w-[60%]'>
                <QuickDifficultyLeftPane />
              </div>
              <div className='no-scrollbar w-full overflow-auto p-6 xl:w-[40%] xl:p-0'>
                <QuickDifficultyKeywordsTable />
              </div>
            </main>
          </div>
        </Suspense>
      </div>
    </div>
  );
}

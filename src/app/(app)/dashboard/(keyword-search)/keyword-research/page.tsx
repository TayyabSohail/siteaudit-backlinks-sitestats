import { Metadata } from 'next';

import { KeywordDashboard } from '@/components/dashboard/keywords-dashboard';
import { KeywordsTable } from '@/components/dashboard/keywords-table';

export const metadata: Metadata = {
  title: 'Keyword Research',
  description: 'Search for keywords and view their details',
};


export default function KeywordResearchPage() {
  return (
    <main className='flex h-full flex-col bg-neutral-50 dark:bg-neutral-900 xl:max-h-[calc(100vh-120px)] xl:flex-row xl:items-stretch'>
      <div className='no-scrollbar w-full flex-1 overflow-auto p-6 xl:w-[60%]'>
        <KeywordDashboard />
      </div>
      <div className='no-scrollbar w-full overflow-auto p-6 xl:w-[40%] xl:p-0'>
        <KeywordsTable />
      </div>
    </main>
  );
}

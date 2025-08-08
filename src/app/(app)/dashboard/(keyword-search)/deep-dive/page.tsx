import { Metadata } from 'next';

import { DeepDiveTable } from '@/components/keyword-research/deep-dive/deep-dive-table';

export const metadata: Metadata = {
  title: 'Deep Dive',
  description: 'Search for keywords and view their details',
};

export default function DeepDivePage() {
  return (
    <main className='no-scrollbar flex h-full flex-col overflow-y-auto bg-neutral-50 p-4 pb-10 dark:bg-neutral-900 xl:max-h-[calc(100vh-120px)]'>
      <DeepDiveTable />
    </main>
  );
}

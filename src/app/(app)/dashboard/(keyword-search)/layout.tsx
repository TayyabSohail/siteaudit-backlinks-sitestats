import type React from 'react';
import { Suspense } from 'react';

import KeywordSearchHeader from '@/components/keyword-research/top-bar/keyword-search-header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='relative flex flex-col md:overflow-hidden xl:h-screen'>
      {/* Navbar is rendered in the parent layout */}
      <main className='flex-1'>
        <Suspense>
          <div className='h-full flex-1'>
            <KeywordSearchHeader />
            {children}
          </div>
        </Suspense>
      </main>
    </div>
  );
}

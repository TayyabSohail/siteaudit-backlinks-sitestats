import { Metadata } from 'next';

import { BrainstormContainer } from '@/components/brainstorm/brainstorm-container';
import { Navbar } from '@/components/common/navbar';

export const metadata: Metadata = {
  title: 'Brainstorm',
  description: 'Get keyword ideas from multiple search engines',
};


export default function KeywordsBrainstormer() {
  
  return (
    <div className='relative flex flex-col'>
      <Navbar />
      <main className='flex-1'>
        <BrainstormContainer />
      </main>
    </div>
  );
}

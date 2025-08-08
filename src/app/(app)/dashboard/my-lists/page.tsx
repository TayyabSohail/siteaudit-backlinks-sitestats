import { Metadata } from 'next';
import React from 'react';

import { Navbar } from '@/components/common/navbar';
import MyListsContainer from '@/components/lists/my-lists-container';

export const metadata: Metadata = {
  title: 'My Lists',
  description: 'View lists of your saved keywords',
};


const MyListsPage = () => {
  return (
    <div className='relative flex flex-col md:overflow-hidden xl:h-screen'>
      <Navbar />
      <MyListsContainer />
    </div>
  );
};

export default MyListsPage;

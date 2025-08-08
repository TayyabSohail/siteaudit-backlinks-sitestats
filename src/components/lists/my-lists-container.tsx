'use client';
import { useState } from 'react';

import DatabaseKeywordsTable from './keywords-table';
import ListsTable from './lists-table';

import { ListView } from '@/types/dao';

const MyListsContainer = () => {
  const [selectedList, setSelectedList] = useState<ListView | null>(null);

  return (
    <main className='flex h-full flex-1 flex-col bg-neutral-50 dark:bg-neutral-900 xl:max-h-[calc(100vh-120px)] xl:flex-row xl:items-stretch'>
      <div className='no-scrollbar w-full flex-1 overflow-auto border-b px-6 xl:w-[60%] xl:border-b-0 xl:border-r xl:px-0'>
        <DatabaseKeywordsTable selectedList={selectedList} />
      </div>
      <div className='no-scrollbar w-full overflow-auto px-6 xl:w-[40%] xl:p-0 xl:px-0'>
        <ListsTable
          selectedList={selectedList}
          setSelectedList={setSelectedList}
        />
      </div>
    </main>
  );
};

export default MyListsContainer;

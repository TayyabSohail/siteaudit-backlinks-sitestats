import React from 'react';

import { BrainstormItem } from '@/schemas/keyword-search/brainstorm';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type BrainstormResultCardProps = {
  title: string;
  icon: React.ReactNode;
  data: BrainstormItem[];
  isLoading?: boolean;
  hasSearched?: boolean;
  setSelectedKeyword: (keyword: string) => void;
};
export function BrainstormResultCard({
  title,
  icon,
  data,
  isLoading,
  setSelectedKeyword,
}: BrainstormResultCardProps) {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center space-x-2 pb-2'>
        {icon}
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className='space-y-2'>
          {!isLoading && (
            <>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <li
                    key={index}
                    className='cursor-pointer rounded-md bg-muted p-2'
                    onClick={() => setSelectedKeyword(item.keyword)}
                  >
                    {item.keyword}
                  </li>
                ))
              ) : (
                <li className='text-muted-foreground'>No suggestions found</li>
              )}
            </>
          )}
          {isLoading &&
            Array.from({ length: 10 }).map((_, i) => (
              <li
                key={i}
                className='h-10 w-full animate-pulse rounded-md bg-muted p-2'
              />
            ))}
        </ul>
      </CardContent>
    </Card>
  );
}

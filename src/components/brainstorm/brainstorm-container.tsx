'use client';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { BiLogoBing } from 'react-icons/bi';
import { FaYahoo, FaYoutube } from 'react-icons/fa';
import { FaCartShopping } from 'react-icons/fa6';
import { FcGoogle } from 'react-icons/fc';
import { SiGooglenews } from 'react-icons/si';
import { useDebounceValue } from 'usehooks-ts';

import { brainstormKeyword } from '@/actions/dataforseo/brainstorm';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { dfsLocations } from '@/constants/dataforseo/locations';
import { paths } from '@/constants/paths';

import { BrainstormResultCard } from './brainstorm-result-card';
import { BrainstormSearchDialog } from './brainstorm-search-dialog';
import { Label } from '../ui/label';

export function BrainstormContainer() {
  const [selectedKeyword, setSelectedKeyword] = useState('');
  const [keyword, setKeyword] = useState('');
  const [countryCode, setCountryCode] = useState('US');
  const [debouncedKeyword] = useDebounceValue(keyword, 1000);
  const dfsLocationCode = useMemo(() => {
    return (
      dfsLocations.find((country) => country.countryCode === countryCode)
        ?.dfsCode || 2840
    );
  }, [countryCode]);

  const countries = dfsLocations.map((country) => ({
    name: country?.name,
    code: country?.countryCode,
  }));

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['keywordSuggestions', debouncedKeyword, countryCode],
    queryFn: () =>
      brainstormKeyword({ keyword: debouncedKeyword, countryCode }),
    enabled: debouncedKeyword.trim().length > 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });
  const results = data;

  return (
    <>
      <BrainstormSearchDialog
        isOpen={!!selectedKeyword}
        onOpenChange={() => setSelectedKeyword('')}
        keyword={selectedKeyword}
        researchPath={`${paths.dashboard.keySearch}?keyword=${selectedKeyword}&locationCode=${dfsLocationCode}`}
        difficultyPath={`${paths.dashboard.quickDifficulty}?keyword=${selectedKeyword}&locationCode=${dfsLocationCode}`}
      />
      <div className='flex w-full flex-col gap-2 border-b px-6 py-3 pb-2'>
        <div className='relative z-0 rounded-lg bg-background shadow-sm md:border xl:w-3/5'>
          <div className='grid flex-1 items-stretch gap-4 sm:grid-cols-3 md:flex md:h-10 md:flex-row md:items-center md:gap-0'>
            <div className='relative col-span-full flex-1 space-y-0'>
              <Label className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                Keyword
              </Label>
              <Input
                placeholder='Enter Keyword...'
                className='focus-visible:ring-0 focus-visible:ring-offset-0 md:rounded-r-none'
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className='relative w-full space-y-0 md:w-40'>
              <Label className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                Location
              </Label>
              <Select
                onValueChange={(value) => setCountryCode(value)}
                value={countryCode}
              >
                <SelectTrigger className='md:rounded-none'>
                  <SelectValue placeholder='Select location' />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type='submit'
              className='col-span-full w-full px-8 md:max-w-28 md:rounded-l-none'
              disabled={isLoading || isFetching}
            >
              Search
            </Button>
          </div>
        </div>
        <p className='text-xs text-neutral-500'>
          Just start typing and suggestions will be supplied from popular search
          engines.
        </p>
      </div>

      <div className='grid grid-cols-1 gap-6 p-6 md:grid-cols-2 xl:grid-cols-4'>
        <BrainstormResultCard
          title='Google'
          icon={<FcGoogle className='size-5' />}
          data={results?.google || []}
          isLoading={isLoading}
          setSelectedKeyword={setSelectedKeyword}
        />
        <BrainstormResultCard
          title='YouTube'
          icon={<FaYoutube className='size-5 text-red-500' />}
          data={results?.youtube || []}
          isLoading={isLoading}
          setSelectedKeyword={setSelectedKeyword}
        />
        <BrainstormResultCard
          title='Bing'
          icon={<BiLogoBing className='h-5 w-5 text-blue-600' />}
          data={results?.bing || []}
          isLoading={isLoading}
          setSelectedKeyword={setSelectedKeyword}
        />
        <BrainstormResultCard
          title='Yahoo'
          icon={<FaYahoo className='h-5 w-5 text-purple-600' />}
          data={results?.yahoo || []}
          isLoading={isLoading}
          setSelectedKeyword={setSelectedKeyword}
        />
        <BrainstormResultCard
          title='Google News'
          icon={<SiGooglenews className='h-5 w-5 text-blue-600' />}
          data={results?.googleNews || []}
          isLoading={isLoading}
          setSelectedKeyword={setSelectedKeyword}
        />
        <BrainstormResultCard
          title='Google Products'
          icon={<FaCartShopping className='h-5 w-5 text-blue-600' />}
          data={results?.googleProducts || []}
          isLoading={isLoading}
          setSelectedKeyword={setSelectedKeyword}
        />
      </div>
    </>
  );
}

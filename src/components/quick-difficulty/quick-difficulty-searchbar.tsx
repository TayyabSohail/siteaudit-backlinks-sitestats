'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { useSearchQuickDifficulty } from '@/hooks/actions/quick-difficulty';

import {
  type QuickDifficultySearchbar,
  quickDifficultySearchbarSchema,
} from '@/schemas/keyword-search/quick-difficulty';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useQuickDifficultyStore } from '@/lib/store/quick-difficulty';
import { dfsLocations } from '@/constants/dataforseo/locations';

function QuickDifficultySearchbar() {
  const searchParams = useSearchParams();
  const paramKeyword = searchParams.get('keyword');
  const paramLocationCode = searchParams.get('locationCode');
  const searchQuickDifficultyAction = useSearchQuickDifficulty();
  const { input } = useQuickDifficultyStore();
  const form = useForm<QuickDifficultySearchbar>({
    resolver: zodResolver(quickDifficultySearchbarSchema),
    defaultValues: {
      keyword: '',
      locationCode: 2840,
      searchType: 'searchbar',
    },
  });

  useEffect(() => {
    // if form is not touched, set the value from the input
    if (!form.formState.isDirty && input?.primaryKeyword)
      form.setValue('keyword', input.primaryKeyword);
  }, [input, form]);

  const onSubmit = (data: QuickDifficultySearchbar) => {
    const commaSeparatedKeywords = data.keyword.split(',').map((k) => k.trim());
    const primaryKeyword = commaSeparatedKeywords[0].trim();
    const secondaryKeywords = commaSeparatedKeywords.slice(1);
    searchQuickDifficultyAction.execute({
      locationCode: data.locationCode,
      searchType: data.searchType,
      primaryKeyword,
      secondaryKeywords,
    });
  };

  useEffect(() => {
    if (paramKeyword && paramLocationCode) {
      form.setValue('keyword', paramKeyword);
      form.setValue('locationCode', Number(paramLocationCode));
      onSubmit({
        searchType: 'searchbar',
        locationCode: Number(paramLocationCode),
        keyword: paramKeyword,
      });
    }
  }, [paramKeyword, paramLocationCode]);

  return (
    <div className='w-full border-b px-6'>
      <div className='flex w-full flex-col items-center gap-3 bg-background py-3 xl:h-16 xl:flex-row xl:justify-between xl:py-0'>
        <div className='w-full xl:w-3/5'>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className='relative z-0 rounded-lg bg-background shadow-sm md:border'
            >
              <div className='grid flex-1 items-stretch gap-4 sm:grid-cols-3 md:flex md:h-10 md:flex-row md:items-center md:gap-0'>
                <FormField
                  control={form.control}
                  name='keyword'
                  render={({ field }) => (
                    <FormItem className='relative col-span-full flex-1 space-y-0'>
                      <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                        Keyword
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder='Enter Keyword...'
                          className='focus-visible:ring-0 focus-visible:ring-offset-0 md:rounded-r-none'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='locationCode'
                  render={({ field }) => (
                    <FormItem className='relative w-full space-y-0 md:w-40'>
                      <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                        Location
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={String(field.value)}
                      >
                        <FormControl>
                          <SelectTrigger className='md:rounded-none'>
                            <SelectValue placeholder='Select location' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {dfsLocations.map((country) => (
                            <SelectItem
                              key={country?.dfsCode}
                              value={`${country?.dfsCode}`}
                            >
                              {country?.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <Button
                  type='submit'
                  className='col-span-full w-full px-8 md:max-w-28 md:rounded-l-none'
                  isLoading={searchQuickDifficultyAction.isPending}
                >
                  Search
                </Button>
              </div>
            </form>
          </Form>
        </div>
        <div className='w-full xl:w-2/5' id='filters-root' />
      </div>
    </div>
  );
}

export default QuickDifficultySearchbar;

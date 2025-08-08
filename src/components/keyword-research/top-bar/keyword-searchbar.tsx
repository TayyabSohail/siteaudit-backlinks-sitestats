'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useSearchKeyword } from '@/hooks/actions/search-keyword';

import {
  type KeywordSearchFormValues,
  searchKeywordRequestSchema,
} from '@/schemas/keyword-search/keyword-search';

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
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useKeywordHistoryStore } from '@/lib/store/keyword-history';
import { useKeywordSearchStore } from '@/lib/store/keyword-search';
import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/date-functions';
import { enumToLabel } from '@/utils/string-functions';
import { depthOptions } from '@/constants/dataforseo/depth';
import { dfsLocations } from '@/constants/dataforseo/locations';
import {
  getFunctionFields,
  groupedKeywordFunctions,
} from '@/constants/dataforseo/search-functions';

function KeywordsSearchbar() {
  const searchParams = useSearchParams();
  const paramKeyword = searchParams.get('keyword');
  const paramLocationCode = searchParams.get('locationCode');
  const searchKeywordAction = useSearchKeyword();
  const { input, setActionResult, setActionMetadata } = useKeywordSearchStore();
  const { getKeywordHistoryData } = useKeywordHistoryStore();
  const form = useForm<KeywordSearchFormValues>({
    resolver: zodResolver(searchKeywordRequestSchema),
    defaultValues: {
      keyword: '',
      locationCode: 2840,
      depth: 0,
      limit: 50,
      keywordFunction: 'google_related_keywords',
      searchType: 'searchbar',
    },
  });
  const keywordFunction = form.watch('keywordFunction');

  useEffect(() => {
    // if form is not touched, set the value from the input
    if (!form.formState.isDirty && input?.keyword)
      form.setValue('keyword', input.keyword);
  }, [input, form]);

  const onSubmit = (data: KeywordSearchFormValues) => {
    const { data: historyData, isSearchRecent } = getKeywordHistoryData(data);
    if (isSearchRecent) {
      const { input: _, updatedAt, ...rest } = historyData;
      setActionResult(rest);
      setActionMetadata({
        error: null,
        isLoading: false,
        initialized: true,
      });
      toast.info('Keyword data fetched from cache.', {
        description: `Last updated on ${formatDate(updatedAt)}.`,
      });
    } else
      searchKeywordAction.execute({ ...data, keyword: data.keyword.trim() });
  };

  useEffect(() => {
    if (paramKeyword && paramLocationCode) {
      form.setValue('keyword', paramKeyword);
      form.setValue('locationCode', Number(paramLocationCode));
      form.setValue('depth', 2);
      onSubmit({
        searchType: 'searchbar',
        locationCode: Number(paramLocationCode),
        keyword: paramKeyword,
        keywordFunction: 'google_related_keywords',
        depth: 2,
        limit: 10,
      });
    }
  }, [paramKeyword, paramLocationCode]);

  const fields = getFunctionFields(keywordFunction);

  return (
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
                  {enumToLabel(fields.keywordLabel)}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={`Enter ${enumToLabel(fields.keywordLabel)}...`}
                    className='focus-visible:ring-0 focus-visible:ring-offset-0 md:rounded-r-none'
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='limit'
            render={({ field }) => (
              <FormItem
                className={cn('relative h-fit w-full space-y-0 md:w-16', {
                  hidden: !fields.limit,
                })}
              >
                <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                  Limit
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={`Enter ${enumToLabel(fields.keywordLabel)}...`}
                    className='focus-visible:ring-0 focus-visible:ring-offset-0 md:rounded-none'
                    type='number'
                    min={1}
                    max={1000}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='depth'
            render={({ field }) => (
              <FormItem
                className={cn('relative h-fit w-full space-y-0 md:w-16', {
                  hidden: !fields.depth,
                })}
              >
                <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                  Depth
                </FormLabel>
                <FormControl>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger className='md:rounded-none'>
                        <p>{form.watch('depth')}</p>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {depthOptions.map((depth) => (
                        <SelectItem key={depth.value} value={`${depth.value}`}>
                          {depth.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

          <FormField
            control={form.control}
            name='keywordFunction'
            render={({ field }) => (
              <FormItem className='relative w-full space-y-0 md:w-60'>
                <FormLabel className='absolute -top-2 left-2 z-10 bg-background px-1 text-xs text-muted-foreground'>
                  Search Type
                </FormLabel>

                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className='md:rounded-none'>
                      <SelectValue placeholder='Select function' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className='divide-y' align='end'>
                    {Object.entries(groupedKeywordFunctions).map(
                      ([name, functions]) => (
                        <SelectGroup key={name}>
                          <SelectLabel>{enumToLabel(name)}</SelectLabel>
                          {functions.map((func) => (
                            <SelectItem key={func} value={func}>
                              {enumToLabel(func)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <Button
            type='submit'
            className='col-span-full w-full px-8 md:max-w-28 md:rounded-l-none'
            isLoading={searchKeywordAction.isPending}
          >
            Search
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default KeywordsSearchbar;

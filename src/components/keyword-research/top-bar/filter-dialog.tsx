'use client';

import { Filter } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import {
  initialFilterState,
  useFilterStore,
} from '@/lib/store/keyword-filters';
import { cn } from '@/lib/utils';
import { FilterState } from '@/utils/filter-utils';

// Function to count active filters - improved with Object.keys
const countActiveFilters = (filters: FilterState): number => {
  return Object.keys(filters).reduce((count, key) => {
    const filterKey = key as keyof FilterState;
    return filters[filterKey] !== initialFilterState[filterKey]
      ? count + 1
      : count;
  }, 0);
};

const FilterDialog = () => {
  // Local state for form values
  const [formFilters, setFormFilters] =
    useState<FilterState>(initialFilterState);

  // Use the filter store
  const { activeFilters, setFilters, resetFilters } = useFilterStore();

  // State for dialog open/close
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Count active filters
  const activeFilterCount = countActiveFilters(activeFilters);

  // // Initialize form values from active filters when dialog opens
  // useEffect(() => {
  //   if (showFilterModal) {
  //     setFormFilters(activeFilters)
  //   }
  // }, [showFilterModal, activeFilters])

  // Handle input changes
  const handleFilterChange = (field: keyof FilterState, value: string) => {
    setFormFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Reset form filters
  const handleResetFilters = () => {
    setFormFilters(initialFilterState);
    resetFilters();
  };

  // Apply filters and close modal
  const handleApplyFilters = () => {
    setShowFilterModal(false);
    // Update the store's activeFilters using the setFilters function
    setFilters(formFilters);
  };

  return (
    <Dialog open={showFilterModal} onOpenChange={setShowFilterModal}>
      <DialogTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='relative bg-input font-semibold sm:w-fit'
          onClick={() => setShowFilterModal(true)}
        >
          <Filter />
          Filter
          <span
            className={cn(
              'absolute -right-2 -top-2 size-4 rounded-full bg-red-500 text-xs text-white',
              {
                hidden: !activeFilterCount,
              },
            )}
          >
            {activeFilterCount}
          </span>
        </Button>
      </DialogTrigger>

      <DialogContent className='sm:max-w-[900px]'>
        <DialogHeader>
          <DialogTitle className='text-lg'>Filter Results</DialogTitle>
        </DialogHeader>

        <div className='grid grid-cols-2 gap-6 py-4'>
          <div className='space-y-2'>
            <label className='font-semibold'>Words to include</label>
            <Input
              placeholder='e.g. coffee, espresso'
              value={formFilters.includeWords}
              onChange={(e) =>
                handleFilterChange('includeWords', e.target.value)
              }
            />
          </div>

          <div className='space-y-2'>
            <label className='font-semibold'>Volume</label>
            <div className='flex items-center gap-2'>
              <Input
                placeholder='0'
                value={formFilters.minVolume}
                onChange={(e) =>
                  handleFilterChange('minVolume', e.target.value)
                }
                type='number'
              />
              <span>to</span>
              <Input
                placeholder='e.g. 10000'
                value={formFilters.maxVolume}
                onChange={(e) =>
                  handleFilterChange('maxVolume', e.target.value)
                }
                type='number'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <label className='font-semibold'>Negative words to exclude</label>
            <Input
              placeholder='e.g. tea'
              value={formFilters.excludeWords}
              onChange={(e) =>
                handleFilterChange('excludeWords', e.target.value)
              }
            />
          </div>

          <div className='space-y-2'>
            <label className='font-semibold'>CPC</label>
            <div className='flex items-center gap-2'>
              <Input
                placeholder='0'
                value={formFilters.minCPC}
                onChange={(e) => handleFilterChange('minCPC', e.target.value)}
                type='number'
                step='0.1'
              />
              <span>to</span>
              <Input
                placeholder='e.g. 5'
                value={formFilters.maxCPC}
                onChange={(e) => handleFilterChange('maxCPC', e.target.value)}
                type='number'
                step='0.1'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <label className='font-semibold'>Number of words in keyword</label>
            <div className='flex items-center gap-2'>
              <Input
                placeholder='1'
                value={formFilters.minWords}
                onChange={(e) => handleFilterChange('minWords', e.target.value)}
                type='number'
              />
              <span>to</span>
              <Input
                placeholder='e.g. 10'
                value={formFilters.maxWords}
                onChange={(e) => handleFilterChange('maxWords', e.target.value)}
                type='number'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <label className='font-semibold'>Score</label>
            <div className='flex items-center gap-2'>
              <Input
                placeholder='1'
                value={formFilters.minScore}
                onChange={(e) => handleFilterChange('minScore', e.target.value)}
                type='number'
              />
              <span>to</span>
              <Input
                placeholder='100'
                value={formFilters.maxScore}
                onChange={(e) => handleFilterChange('maxScore', e.target.value)}
                type='number'
              />
            </div>
          </div>
        </div>

        <div className='flex w-full items-center justify-between'>
          <p className='mt-2 text-xs text-muted-foreground'>
            Use (+) for AND and (,) for OR when adding keywords to include and
            negative words to filter results.
          </p>

          <div className='mt-4 flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={handleResetFilters}
              className='text-md border-[1px] text-black'
            >
              Reset
            </Button>
            <Button onClick={handleApplyFilters} className='text-md'>
              Filter
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FilterDialog;

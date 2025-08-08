import { create } from 'zustand';

import { FilterState } from '@/utils/filter-utils';

export const initialFilterState: FilterState = {
  includeWords: '',
  excludeWords: '',
  minVolume: '0',
  maxVolume: '',
  minCPC: '0',
  maxCPC: '',
  minWords: '1',
  maxWords: '',
  minScore: '0',
  maxScore: '',
};

interface FilterStore {
  // State
  activeFilters: FilterState;

  // Actions
  setFilters: (filters: FilterState) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterStore>((set) => ({
  // Initial state
  activeFilters: initialFilterState,

  // Actions
  setFilters: (filters) =>
    set({
      activeFilters: filters,
    }),

  resetFilters: () =>
    set({
      activeFilters: initialFilterState,
    }),
}));

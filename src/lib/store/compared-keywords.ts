import {
  CompareKeywordData,
  CompareKeywordRequest
} from '@/schemas/keyword-search/compare-keywords';

import { createActionStore } from '.';

interface ComparedKeywordsCustomProps {
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}

export const useComparedKeywordsStore = createActionStore<
  CompareKeywordData,
  CompareKeywordRequest,
  ComparedKeywordsCustomProps
>('compare-keywords', (set) => ({
  openModal: false,
  setOpenModal: (open) => set({ openModal: open }),
}));

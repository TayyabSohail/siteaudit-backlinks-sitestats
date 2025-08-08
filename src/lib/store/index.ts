'use client';

import { create, type StoreApi } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { NextSafeActionErrorObject } from '@/types/safe-action';

export interface ActionMetatata {
  isLoading: boolean;
  actionKey: string | null;
  error: NextSafeActionErrorObject | null;
  initialized: boolean;
}

interface ActionState<T, R> {
  result: T | null;
  input: R | null;
  metadata: ActionMetatata;

  setActionResult: (result: Partial<T>) => void;
  resetActionResult: (result: T) => void;
  setInput: (input: R) => void;
  setActionMetadata: (metatata: Partial<ActionMetatata>) => void;
  setActionState: (state: Partial<ActionState<T, R>>) => void;
}

type SetState<T> = (
  partial: T | Partial<T> | ((state: T) => T | Partial<T>),
  replace?: false,
) => void;

/**
 * Creates a store hook for a specific action with optional custom properties
 * @param actionName The name of the action (used for storage key)
 * @param customProperties Additional custom properties and methods to add to the store
 * @returns A Zustand store hook configured for the specific action with custom properties
 */
export function createActionStore<
  TResult extends object,
  TInput extends object,
  TCustom extends object = object,
>(
  actionName: string,
  customProperties?:
    | TCustom
    | ((
        set: SetState<ActionState<TResult, TInput> & TCustom>,
        get: StoreApi<ActionState<TResult, TInput> & TCustom>['getState'],
      ) => TCustom),
) {
  type CombinedState = ActionState<TResult, TInput> & TCustom;

  return create<CombinedState>()(
    persist(
      (set, get) => {
        // Base state and methods
        const baseState: ActionState<TResult, TInput> = {
          result: null,
          input: null,

          metadata: {
            isLoading: false,
            actionKey: null,
            error: null,
            initialized: false,
          },

          setActionMetadata: (newData) =>
            set((prev) => ({
              ...prev,
              metadata: { ...prev.metadata, ...newData },
            })),
          setInput: (newInput) => set((prev) => ({ ...prev, input: newInput })),
          setActionResult: (newResult) =>
            set((prev) => ({
              ...prev,
              result: prev.result
                ? { ...prev.result, ...newResult }
                : newResult,
            })),
          setActionState: (newState) =>
            set((prev) => ({ ...prev, ...newState })),
          resetActionResult: (newResult) =>
            set((prev) => ({
              ...prev,
              result: newResult,
            })),
        };

        // Determine custom properties
        let custom: TCustom = {} as TCustom;
        if (customProperties) {
          if (typeof customProperties === 'function') {
            custom = customProperties(set, get);
          } else {
            custom = customProperties;
          }
        }

        // Combine base state with custom properties
        return {
          ...baseState,
          ...custom,
        } as CombinedState;
      },
      {
        name: `${actionName}-storage`,
        storage: createJSONStorage(() => localStorage),
      },
    ),
  );
}

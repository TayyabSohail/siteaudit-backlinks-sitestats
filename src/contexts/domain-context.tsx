'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUnifiedSearchHistory } from '@/actions/search-history';

export interface SearchHistoryItem {
  domain: string;
  lastSearched: string;
  hasBacklinksData: boolean;
  hasSiteStatsData: boolean;
}

interface DomainContextType {
  currentDomain: string | null;
  setCurrentDomain: (domain: string | null) => void;
  searchHistory: SearchHistoryItem[];
  refreshHistory: () => Promise<void>;
  isLoading: boolean;
  clearDomain: () => void;
}

const DomainContext = createContext<DomainContextType | undefined>(undefined);

const DOMAIN_STORAGE_KEY = 'seo-analysis-current-domain';

export function DomainProvider({ children }: { children: React.ReactNode }) {
  const [currentDomain, setCurrentDomainState] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load domain from localStorage on mount
  useEffect(() => {
    const savedDomain = localStorage.getItem(DOMAIN_STORAGE_KEY);
    if (savedDomain) {
      setCurrentDomainState(savedDomain);
    }
  }, []);

  // Save domain to localStorage when it changes
  const setCurrentDomain = useCallback((domain: string | null) => {
    setCurrentDomainState(domain);
    if (domain) {
      localStorage.setItem(DOMAIN_STORAGE_KEY, domain);
    } else {
      localStorage.removeItem(DOMAIN_STORAGE_KEY);
    }
  }, []);

  const clearDomain = useCallback(() => {
    setCurrentDomain(null);
  }, [setCurrentDomain]);

  // Fetch search history
  const refreshHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getUnifiedSearchHistory();
      if (!result.error && result.data) {
        // Use the unified search history data
        const transformedHistory: SearchHistoryItem[] = result.data.map(item => ({
          domain: item.domain,
          lastSearched: item.lastSearched,
          hasBacklinksData: item.hasBacklinksData,
          hasSiteStatsData: item.hasSiteStatsData,
        }));
        setSearchHistory(transformedHistory);
      }
    } catch (error) {
      console.error('Error fetching search history:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh history on mount and when domain changes
  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  const value = {
    currentDomain,
    setCurrentDomain,
    searchHistory,
    refreshHistory,
    isLoading,
    clearDomain,
  };

  return (
    <DomainContext.Provider value={value}>
      {children}
    </DomainContext.Provider>
  );
}

export function useDomain() {
  const context = useContext(DomainContext);
  if (context === undefined) {
    throw new Error('useDomain must be used within a DomainProvider');
  }
  return context;
}
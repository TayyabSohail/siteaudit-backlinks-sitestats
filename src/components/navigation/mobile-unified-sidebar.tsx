'use client';

import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { UnifiedSidebar } from './unified-sidebar';

interface MobileUnifiedSidebarProps {
  domain: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentSection?: 'backlinks' | 'site-stats';
  hasBacklinksData?: boolean;
  hasSiteStatsData?: boolean;
  isLoadingData?: boolean;
}

export function MobileUnifiedSidebar({
  domain,
  isOpen,
  onOpenChange,
  currentSection,
  hasBacklinksData,
  hasSiteStatsData,
  isLoadingData,
}: MobileUnifiedSidebarProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[300px] p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle>Navigation</SheetTitle>
        </SheetHeader>
        <div className="px-4 py-6">
          <UnifiedSidebar
            domain={domain}
            currentSection={currentSection}
            hasBacklinksData={hasBacklinksData}
            hasSiteStatsData={hasSiteStatsData}
            isLoadingData={isLoadingData}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
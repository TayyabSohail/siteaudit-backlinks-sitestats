'use client';

import { useParams, usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { UnifiedSidebar } from '@/components/navigation/unified-sidebar';
import { MobileUnifiedSidebar } from '@/components/navigation/mobile-unified-sidebar';
import { SectionHeader } from '@/components/navigation/section-header';
import { useDomain } from '@/contexts/domain-context';
import { useDataAvailability } from '@/hooks/use-data-availability';

interface BacklinksDomainLayoutProps {
  children: React.ReactNode;
}

export default function BacklinksDomainLayout({
  children,
}: BacklinksDomainLayoutProps) {
  const paramsHook = useParams<{ domain: string }>();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { setCurrentDomain } = useDomain();
  
  const domain = paramsHook.domain;
  const decodedDomain = decodeURIComponent(domain);
  const { hasBacklinksData, hasSiteStatsData, isLoading: isLoadingData } = useDataAvailability(decodedDomain);

  // Update domain context when component mounts or domain changes
  useEffect(() => {
    if (decodedDomain) {
      setCurrentDomain(decodedDomain);
    }
  }, [decodedDomain, setCurrentDomain]);

  return (
    <div className="flex h-screen flex-col">
      <SectionHeader
        domain={decodedDomain}
        onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isMobileMenuOpen={isMobileMenuOpen}
      />
      
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* Desktop Sidebar */}
          <div className="hidden md:block border-r bg-muted/10">
            <div className="p-6">
              <UnifiedSidebar
                domain={decodedDomain}
                currentSection="backlinks"
                hasBacklinksData={hasBacklinksData}
                hasSiteStatsData={hasSiteStatsData}
                isLoadingData={isLoadingData}
              />
            </div>
          </div>

          {/* Mobile Sidebar */}
          <MobileUnifiedSidebar
            domain={decodedDomain}
            isOpen={isMobileMenuOpen}
            onOpenChange={setIsMobileMenuOpen}
            currentSection="backlinks"
            hasBacklinksData={hasBacklinksData}
            hasSiteStatsData={hasSiteStatsData}
            isLoadingData={isLoadingData}
          />

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto p-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
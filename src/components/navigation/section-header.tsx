'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  RefreshCw, 
  Menu, 
  X,
  Clock,
  BarChart3,
  LinkIcon
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useDomain } from '@/contexts/domain-context';

interface SectionHeaderProps {
  domain: string;
  onMenuClick: () => void;
  isMobileMenuOpen: boolean;
  lastUpdated?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function SectionHeader({
  domain,
  onMenuClick,
  isMobileMenuOpen,
  lastUpdated,
  onRefresh,
  isRefreshing = false,
}: SectionHeaderProps) {
  const pathname = usePathname();
  const { clearDomain } = useDomain();
  const isBacklinks = pathname.includes('/backlinks/');
  const isSiteStats = pathname.includes('/site-stats/');

  const currentSection = isBacklinks ? 'Backlinks' : isSiteStats ? 'Site Stats' : '';
  const sectionIcon = isBacklinks ? <LinkIcon className="h-4 w-4" /> : <BarChart3 className="h-4 w-4" />;

  return (
    <div className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onMenuClick}
      >
        {isMobileMenuOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </Button>

      {/* Section Info */}
      <div className="flex flex-1 items-center gap-4">
        <div className="flex items-center gap-2">
          {sectionIcon}
          <span className="font-semibold">{currentSection}</span>
        </div>

        {/* Domain Display */}
        <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-1">
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
            alt=""
            className="h-4 w-4"
          />
          <span className="text-sm font-medium">{domain}</span>
        </div>

        {/* Section Switcher */}
        <div className="hidden md:flex items-center gap-1 rounded-lg bg-muted p-1">
          <Button
            variant={isBacklinks ? "secondary" : "ghost"}
            size="sm"
            className="h-7 px-3"
            onClick={() => {
              const path = pathname.split('/').pop() || 'overview';
              window.location.href = `/backlinks/${encodeURIComponent(domain)}/${path}`;
            }}
          >
            <LinkIcon className="mr-1 h-3 w-3" />
            Backlinks
          </Button>
          <Button
            variant={isSiteStats ? "secondary" : "ghost"}
            size="sm"
            className="h-7 px-3"
            onClick={() => {
              const path = pathname.split('/').pop() || 'overview';
              window.location.href = `/site-stats/${encodeURIComponent(domain)}/${path}`;
            }}
          >
            <BarChart3 className="mr-1 h-3 w-3" />
            Site Stats
          </Button>
        </div>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-3">
        {/* Last Updated */}
        {lastUpdated && (
          <div className="hidden md:flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              Updated {formatDistanceToNow(new Date(lastUpdated), { addSuffix: true })}
            </span>
          </div>
        )}

        {/* Refresh Button */}
        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn(
              "h-4 w-4",
              isRefreshing && "animate-spin"
            )} />
            <span className="ml-1 hidden md:inline">
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </span>
          </Button>
        )}
      </div>
    </div>
  );
}
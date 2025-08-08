'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LinkIcon, 
  BarChart3, 
  FileText, 
  Users, 
  TrendingUp, 
  Hash,
  CheckCircle,
  Loader2,
  Circle,
  ChevronRight
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface UnifiedSidebarProps {
  domain: string;
  currentSection?: 'backlinks' | 'site-stats';
  hasBacklinksData?: boolean;
  hasSiteStatsData?: boolean;
  isLoadingData?: boolean;
}

interface SidebarItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  hasData?: boolean;
  isLoading?: boolean;
}

interface SidebarSection {
  section: string;
  icon: React.ReactNode;
  items: SidebarItem[];
}

export function UnifiedSidebar({ 
  domain, 
  currentSection,
  hasBacklinksData = false,
  hasSiteStatsData = false,
  isLoadingData = false,
}: UnifiedSidebarProps) {
  const pathname = usePathname();

  const sidebarSections: SidebarSection[] = [
    {
      section: 'Backlinks',
      icon: <LinkIcon className="h-4 w-4" />,
      items: [
        { 
          label: 'Overview', 
          href: `/backlinks/${encodeURIComponent(domain)}/overview`,
          icon: <TrendingUp className="h-4 w-4" />,
          hasData: hasBacklinksData,
        },
        { 
          label: 'Backlinks', 
          href: `/backlinks/${encodeURIComponent(domain)}/backlinks`,
          icon: <LinkIcon className="h-4 w-4" />,
          hasData: hasBacklinksData,
        },
        { 
          label: 'Anchors', 
          href: `/backlinks/${encodeURIComponent(domain)}/anchors`,
          icon: <Hash className="h-4 w-4" />,
          hasData: hasBacklinksData,
        },
        { 
          label: 'Top Pages', 
          href: `/backlinks/${encodeURIComponent(domain)}/top-pages`,
          icon: <FileText className="h-4 w-4" />,
          hasData: hasBacklinksData,
        },
        { 
          label: 'Competitors', 
          href: `/backlinks/${encodeURIComponent(domain)}/competitors`,
          icon: <Users className="h-4 w-4" />,
          hasData: hasBacklinksData,
        },
      ]
    },
    {
      section: 'Site Stats',
      icon: <BarChart3 className="h-4 w-4" />,
      items: [
        { 
          label: 'Overview', 
          href: `/site-stats/${encodeURIComponent(domain)}/overview`,
          icon: <TrendingUp className="h-4 w-4" />,
          hasData: hasSiteStatsData,
        },
        { 
          label: 'Keywords', 
          href: `/site-stats/${encodeURIComponent(domain)}/keywords`,
          icon: <Hash className="h-4 w-4" />,
          hasData: hasSiteStatsData,
        },
        { 
          label: 'Pages', 
          href: `/site-stats/${encodeURIComponent(domain)}/pages`,
          icon: <FileText className="h-4 w-4" />,
          hasData: hasSiteStatsData,
        },
        { 
          label: 'Competitor Domains', 
          href: `/site-stats/${encodeURIComponent(domain)}/competitors`,
          icon: <Users className="h-4 w-4" />,
          hasData: hasSiteStatsData,
        },
      ]
    }
  ];

  const isActive = (href: string) => pathname === href;

  const getDataIcon = (hasData?: boolean, isLoading?: boolean) => {
    if (isLoading || isLoadingData) {
      return <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />;
    }
    if (hasData) {
      return <CheckCircle className="h-3 w-3 text-green-500" />;
    }
    return <Circle className="h-3 w-3 text-muted-foreground" />;
  };

  return (
    <aside className="w-full lg:w-64">
      <nav className="space-y-6">
        {sidebarSections.map((section) => (
          <div key={section.section}>
            {/* Section Header */}
            <div className="flex items-center gap-2 px-3 py-2">
              {section.icon}
              <span className="font-semibold text-sm">{section.section}</span>
            </div>

            {/* Section Items */}
            <div className="space-y-1">
              {section.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent",
                    isActive(item.href) && "bg-accent font-medium"
                  )}
                >
                  {item.icon && (
                    <span className="text-muted-foreground">{item.icon}</span>
                  )}
                  <span className="flex-1">{item.label}</span>
                  {getDataIcon(item.hasData, item.isLoading)}
                  {isActive(item.href) && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Domain Info */}
      <div className="mt-8 rounded-lg border bg-muted/50 p-4">
        <div className="flex items-center gap-2">
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
            alt=""
            className="h-4 w-4"
          />
          <span className="text-sm font-medium truncate">{domain}</span>
        </div>
        <div className="mt-2 flex gap-2 text-xs">
          <Link
            href="/seo-analysis"
            className="text-muted-foreground hover:text-foreground"
          >
            Change domain
          </Link>
          <span className="text-muted-foreground">•</span>
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => window.location.reload()}
          >
            Refresh data
          </button>
        </div>
      </div>
    </aside>
  );
}
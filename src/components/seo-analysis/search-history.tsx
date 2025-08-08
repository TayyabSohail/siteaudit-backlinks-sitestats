'use client';

import React from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Clock, BarChart3, LinkIcon, Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDomain } from '@/contexts/domain-context';
import { useDomainNavigation } from '@/hooks/use-domain';

export function SearchHistory() {
  const { searchHistory, isLoading } = useDomain();
  const { setDomainAndNavigate } = useDomainNavigation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (searchHistory.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No search history yet. Start by analyzing a domain above.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Domain</TableHead>
            <TableHead>Last Searched</TableHead>
            <TableHead>Data Available</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {searchHistory.map((item) => (
            <TableRow key={item.domain}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=16`}
                    alt=""
                    className="h-4 w-4"
                  />
                  {item.domain}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(item.lastSearched), { addSuffix: true })}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {item.hasBacklinksData ? (
                    <Badge variant="secondary" className="gap-1">
                      <LinkIcon className="h-3 w-3" />
                      Backlinks
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-muted-foreground">
                      <Loader2 className="h-3 w-3" />
                      Backlinks
                    </Badge>
                  )}
                  {item.hasSiteStatsData ? (
                    <Badge variant="secondary" className="gap-1">
                      <BarChart3 className="h-3 w-3" />
                      Site Stats
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-muted-foreground">
                      <Loader2 className="h-3 w-3" />
                      Site Stats
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/backlinks/${encodeURIComponent(item.domain)}/overview`}
                    className="text-sm text-blue-600 hover:underline"
                    onClick={(e) => {
                      e.preventDefault();
                      setDomainAndNavigate(item.domain, 'backlinks');
                    }}
                  >
                    View Backlinks
                  </Link>
                  <Link
                    href={`/site-stats/${encodeURIComponent(item.domain)}/overview`}
                    className="text-sm text-blue-600 hover:underline"
                    onClick={(e) => {
                      e.preventDefault();
                      setDomainAndNavigate(item.domain, 'site-stats');
                    }}
                  >
                    View Stats
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
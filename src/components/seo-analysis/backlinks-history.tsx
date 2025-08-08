'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { format, parseISO } from 'date-fns';
import { Loader2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDomainNavigation } from '@/hooks/use-domain';

interface BacklinkSearchRecord {
  id: string;
  domain: string;
  created_at: string;
  endpoint: string;
}

export function BacklinksHistory() {
  const [searches, setSearches] = useState<BacklinkSearchRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { setDomainAndNavigate } = useDomainNavigation();
  const router = useRouter();

  useEffect(() => {
    fetchSearchHistory();
  }, []);

  const fetchSearchHistory = async () => {
    try {
      // Use imported supabase client
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setIsLoading(false);
        return;
      }

      // Fetch recent backlinks searches
      const { data, error } = await supabase
        .from('backlinks_api_log')
        .select('*')
        .eq('user_id', user.id)
        .eq('endpoint', 'timeseries_summary') // Use a specific endpoint to avoid duplicates
        .is('error_message', null)
        .order('api_call_timestamp', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching search history:', error);
      } else if (data) {
        // Transform data and remove duplicates
        const uniqueDomains = new Map();
        data.forEach((item, index) => {
          if (!uniqueDomains.has(item.target)) {
            uniqueDomains.set(item.target, {
              id: item.id || `backlink-${index}-${item.target}`, // Ensure unique ID
              domain: item.target,
              created_at: item.api_call_timestamp,
              endpoint: item.endpoint,
            });
          }
        });
        setSearches(Array.from(uniqueDomains.values()).slice(0, 5));
      }
    } catch (error) {
      console.error('Error in fetchSearchHistory:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDomainClick = (domain: string) => {
    setDomainAndNavigate(domain, 'backlinks');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (searches.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No recent backlink searches. Start by analyzing a domain above.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Domain</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {searches.map((search) => (
            <TableRow key={search.id}>
              <TableCell className="font-medium">
                <button
                  onClick={() => handleDomainClick(search.domain)}
                  className="text-primary hover:underline flex items-center gap-1"
                >
                  {search.domain}
                  <ExternalLink className="h-3 w-3" />
                </button>
              </TableCell>
              <TableCell>
                {format(parseISO(search.created_at), 'yyyy-MM-dd')}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDomainClick(search.domain)}
                >
                  View Report
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
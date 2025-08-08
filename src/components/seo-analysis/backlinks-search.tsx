'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Search, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useDomainNavigation } from '@/hooks/use-domain';
import { supabase } from '@/lib/supabase/client';
import { Badge } from '@/components/ui/badge';

export function BacklinksSearch() {
  const [domain, setDomain] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { setDomainAndNavigate } = useDomainNavigation();
  const router = useRouter();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!domain || isSubmitting) return;

    setIsSubmitting(true);
    setError('');
    
    // Sanitize domain - remove protocol and trailing slashes
    const sanitizedDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '') // Remove http:// or https://
      .replace(/^www\./, '') // Remove www.
      .replace(/\/$/, ''); // Remove trailing slash
    
    try {
      // Update domain context and navigate to backlinks overview
      setDomainAndNavigate(sanitizedDomain, 'backlinks');

      // Define backlinks endpoints to call
      const backlinksEndpoints = [
        'timeseries_summary',
        'anchors',
        'backlinks',
        'domain_pages',
        'competitors',
      ];

      // Trigger backlinks analysis
      const backlinksPromises = backlinksEndpoints.map((endpoint) =>
        supabase.functions.invoke('fetch-backlinks-data', {
          body: JSON.stringify({
            endpoint,
            target: sanitizedDomain,
          }),
        })
      );

      // Execute all requests in parallel
      const results = await Promise.allSettled(backlinksPromises);

      // Count successes
      let successCount = 0;
      results.forEach((result) => {
        if (result.status === 'fulfilled' && !result.value.error) {
          successCount++;
        }
      });

      // Show appropriate notifications
      if (successCount === backlinksEndpoints.length) {
        toast.success(`Backlink analysis complete for ${sanitizedDomain}`);
      } else if (successCount > 0) {
        toast.warning('Backlink analysis partially complete. Some data may be missing.');
      } else {
        setError('Failed to fetch backlinks data. Please try again.');
        toast.error('Backlink analysis failed');
      }

    } catch (error) {
      console.error('Error during backlinks search:', error);
      toast.error('An unexpected error occurred');
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-grow">
            <Input
              type="text"
              placeholder="example.com"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="text-base"
              disabled={isSubmitting}
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1.5">
              Domain
            </Badge>
            <Button type="submit" disabled={isSubmitting || !domain} size="default">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </>
              )}
            </Button>
          </div>
        </div>


        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </form>
    </div>
  );
}
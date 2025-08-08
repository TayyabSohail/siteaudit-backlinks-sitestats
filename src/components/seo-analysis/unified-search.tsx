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
import { initiateSiteStatsAnalysis } from '@/actions/site-stats';

interface UnifiedSearchProps {
  defaultSection?: 'backlinks' | 'site-stats';
}

export function UnifiedSearch({ defaultSection = 'backlinks' }: UnifiedSearchProps) {
  const [domain, setDomain] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ backlinks?: string; siteStats?: string }>({});
  const { setDomainAndNavigate } = useDomainNavigation();
  const router = useRouter();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!domain || isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});
    
    // Sanitize domain - remove protocol and trailing slashes
    const sanitizedDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '') // Remove http:// or https://
      .replace(/^www\./, '') // Remove www.
      .replace(/\/$/, ''); // Remove trailing slash
    
    const encodedDomain = encodeURIComponent(sanitizedDomain);

    try {
      // Update domain context and navigate immediately
      setDomainAndNavigate(sanitizedDomain, defaultSection);

      // Define all endpoints to call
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

      // Trigger site stats analysis
      const siteStatsPromise = initiateSiteStatsAnalysis(sanitizedDomain);

      // Execute all requests in parallel
      const [backlinksResults, siteStatsResult] = await Promise.allSettled([
        Promise.allSettled(backlinksPromises),
        siteStatsPromise,
      ]);

      // Handle backlinks results
      let backlinksSuccess = 0;
      let backlinksErrors = 0;
      if (backlinksResults.status === 'fulfilled') {
        backlinksResults.value.forEach((result) => {
          if (result.status === 'fulfilled' && !result.value.error) {
            backlinksSuccess++;
          } else {
            backlinksErrors++;
          }
        });
      }

      // Handle site stats result
      const siteStatsSuccess = 
        siteStatsResult.status === 'fulfilled' && 
        siteStatsResult.value && 
        !siteStatsResult.value.error;

      // Show appropriate notifications
      if (backlinksSuccess > 0 && siteStatsSuccess) {
        toast.success(`Analysis complete for ${sanitizedDomain}`);
      } else if (backlinksSuccess > 0 || siteStatsSuccess) {
        toast.warning('Analysis partially complete. Some data may be missing.');
      } else {
        toast.error('Analysis failed. Please try again.');
      }

      // Update errors state for display
      if (backlinksErrors === backlinksEndpoints.length) {
        setErrors(prev => ({ ...prev, backlinks: 'Failed to fetch backlinks data' }));
      }
      if (!siteStatsSuccess) {
        setErrors(prev => ({ ...prev, siteStats: 'Failed to fetch site stats data' }));
      }

    } catch (error) {
      console.error('Error during unified search:', error);
      toast.error('An unexpected error occurred');
      setErrors({ 
        backlinks: 'Unexpected error', 
        siteStats: 'Unexpected error' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center space-x-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Enter domain (e.g., example.com)"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="pl-10"
              disabled={isSubmitting}
              required
            />
          </div>
          <Button type="submit" disabled={isSubmitting || !domain}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze'
            )}
          </Button>
        </div>

        {(errors.backlinks || errors.siteStats) && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                {errors.backlinks && <div>Backlinks: {errors.backlinks}</div>}
                {errors.siteStats && <div>Site Stats: {errors.siteStats}</div>}
              </div>
            </AlertDescription>
          </Alert>
        )}
      </form>
    </div>
  );
}
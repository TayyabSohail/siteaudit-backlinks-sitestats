'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Search, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useDomainNavigation } from '@/hooks/use-domain';
import { initiateSiteStatsAnalysis } from '@/actions/site-stats';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function SiteStatsSearch() {
  const [domain, setDomain] = useState<string>('');
  const [location, setLocation] = useState<string>('United States');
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
      // Update domain context and navigate to site stats overview
      setDomainAndNavigate(sanitizedDomain, 'site-stats');

      // Trigger site stats analysis
      const result = await initiateSiteStatsAnalysis(sanitizedDomain);

      // Show appropriate notifications
      if (result && !result.error) {
        toast.success(`Site stats analysis complete for ${sanitizedDomain}`);
      } else {
        setError(result?.error || 'Failed to fetch site stats data. Please try again.');
        toast.error('Site stats analysis failed');
      }

    } catch (error) {
      console.error('Error during site stats search:', error);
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
          <Select value={location} onValueChange={setLocation}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="United States">United States</SelectItem>
              <SelectItem value="United Kingdom">United Kingdom</SelectItem>
              <SelectItem value="Canada">Canada</SelectItem>
              <SelectItem value="Australia">Australia</SelectItem>
              <SelectItem value="Germany">Germany</SelectItem>
              <SelectItem value="France">France</SelectItem>
              <SelectItem value="Japan">Japan</SelectItem>
              <SelectItem value="India">India</SelectItem>
            </SelectContent>
          </Select>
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
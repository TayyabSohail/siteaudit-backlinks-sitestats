import React from 'react';
import { SiteStatsSearch } from '@/components/seo-analysis/site-stats-search';
import { SiteStatsHistory } from '@/components/seo-analysis/site-stats-history';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Search, TrendingUp, FileText, Users, Target, Activity } from 'lucide-react';

export default function SiteStatsAnalysisPage() {
  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">Site Stats Analysis</h1>
        <p className="text-lg text-muted-foreground">
          Enter a domain to analyze organic search performance, keyword rankings, and traffic metrics.
        </p>
      </div>

      {/* Search Section */}
      <Card>
        <CardContent className="pt-6">
          <SiteStatsSearch />
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Traffic Analytics</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Organic traffic estimates and historical trends
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Keyword Rankings</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Track keyword positions and search visibility
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Competitor Domains</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Identify and analyze SERP competitors
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search History */}
      <Card>
        <CardHeader>
          <CardTitle>Site Stats Search History</CardTitle>
          <CardDescription>
            Your recently analyzed domains for site statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SiteStatsHistory />
        </CardContent>
      </Card>
    </div>
  );
}
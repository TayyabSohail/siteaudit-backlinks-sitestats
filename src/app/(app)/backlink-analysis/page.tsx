import React from 'react';
import { BacklinksSearch } from '@/components/seo-analysis/backlinks-search';
import { BacklinksHistory } from '@/components/seo-analysis/backlinks-history';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LinkIcon, Search, TrendingUp, FileText, Users, Shield, Activity } from 'lucide-react';

export default function BacklinkAnalysisPage() {
  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">Backlink Analysis</h1>
        <p className="text-lg text-muted-foreground">
          Add in a root domain, or a specific URL to get stats on traffic, keywords, and more.
        </p>
      </div>

      {/* Search Section */}
      <Card>
        <CardContent className="pt-6">
          <BacklinksSearch />
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <LinkIcon className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Complete Profile</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Full backlink profile with all referring domains and pages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Historical Data</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Track backlink growth and domain authority over time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Competitor Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Compare backlink profiles with your competitors
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search History */}
      <Card>
        <CardHeader>
          <CardTitle>Backlink Search History</CardTitle>
          <CardDescription>
            Your recently analyzed domains for backlink analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BacklinksHistory />
        </CardContent>
      </Card>
    </div>
  );
}
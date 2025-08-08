import React from 'react';
import { UnifiedSearch } from '@/components/seo-analysis/unified-search';
import { SearchHistory } from '@/components/seo-analysis/search-history';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, LinkIcon, Search, TrendingUp, Users, FileText } from 'lucide-react';

export default function SEOAnalysisPage() {
  return (
    <div className="container mx-auto max-w-7xl p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">SEO Analysis Tool</h1>
        <p className="text-lg text-muted-foreground">
          Get comprehensive backlinks and site stats analysis in one place
        </p>
      </div>

      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle>Analyze a Domain</CardTitle>
          <CardDescription>
            Enter a domain to get instant backlinks analysis and site statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UnifiedSearch />
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Backlinks Features */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              <CardTitle>Backlinks Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <Search className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Complete backlink profile with referring domains</span>
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Historical trends and domain authority metrics</span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Anchor text distribution and analysis</span>
              </li>
              <li className="flex items-start gap-2">
                <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Competitor backlink comparison</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Site Stats Features */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              <CardTitle>Site Statistics</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <TrendingUp className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Organic traffic estimates and trends</span>
              </li>
              <li className="flex items-start gap-2">
                <Search className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Keyword rankings and visibility</span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>Top performing pages by traffic</span>
              </li>
              <li className="flex items-start gap-2">
                <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>SERP competitor analysis</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Search History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Searches</CardTitle>
          <CardDescription>
            Your recently analyzed domains with quick access to results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SearchHistory />
        </CardContent>
      </Card>
    </div>
  );
}
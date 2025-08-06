import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, FileSpreadsheet, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { SharedBusinessCase } from '@shared/schema';

// Utility functions for formatting
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatPercent = (percent: number): string => {
  return `${percent.toFixed(1)}%`;
};

const formatMonths = (months: number): string => {
  if (months < 1) return 'Less than 1 month';
  if (months === 1) return '1 month';
  return `${Math.round(months)} months`;
};

export default function SharedView() {
  const [match, params] = useRoute('/share/:shareId');
  const [sharedCase, setSharedCase] = useState<SharedBusinessCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!match || !params?.shareId) return;

    const fetchSharedCase = async () => {
      try {
        const response = await fetch(`/api/shared/${params.shareId}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to load shared business case');
        }
        const data = await response.json();
        setSharedCase(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load shared business case');
      } finally {
        setLoading(false);
      }
    };

    fetchSharedCase();
  }, [match, params?.shareId]);

  if (!match) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading shared business case...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Error Loading Business Case</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={() => window.location.href = '/'} variant="outline">
                Create New Business Case
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!sharedCase) return null;

  const calc = sharedCase.calculations as any;
  const responses = sharedCase.responses as any;
  const narrative = sharedCase.narrative as any;
  const caseStudy = sharedCase.caseStudy as any;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{sharedCase.title}</h1>
              <p className="text-muted-foreground">
                Shared on {sharedCase.createdAt ? new Date(sharedCase.createdAt).toLocaleDateString() : 'Unknown date'}
              </p>
            </div>
            <Badge variant={sharedCase.userIntent === 'proposal' ? 'default' : 'secondary'}>
              {sharedCase.userIntent === 'proposal' ? 'Proposal' : 'Case Study'}
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Key Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Key Financial Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">
                  {formatCurrency(calc.net_monthly_savings || 0)}
                </div>
                <div className="text-sm text-muted-foreground">Monthly Savings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {formatCurrency(calc.annual_savings || 0)}
                </div>
                <div className="text-sm text-muted-foreground">Annual Savings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">
                  {formatPercent(calc.first_year_roi_percent || 0)}
                </div>
                <div className="text-sm text-muted-foreground">ROI</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-teal-400">
                  {formatMonths(calc.payback_period_months || 0)}
                </div>
                <div className="text-sm text-muted-foreground">Payback Period</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Executive Summary */}
        {narrative?.executiveSummary && (
          <Card>
            <CardHeader>
              <CardTitle>Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="text-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: narrative.executiveSummary }}
              />
            </CardContent>
          </Card>
        )}

        {/* Detailed Financial Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Financial Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4">Current State Costs</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Manual Cost:</span>
                    <span className="font-medium">{formatCurrency(calc.monthly_time_cost || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Risk Cost:</span>
                    <span className="font-medium">{formatCurrency(calc.total_monthly_risk_cost || 0)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-semibold">
                    <span>Total Monthly Cost:</span>
                    <span className="text-red-400">{formatCurrency(calc.total_monthly_manual_cost || 0)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg mb-4">Automation Investment</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Upfront Investment:</span>
                    <span className="font-medium">{formatCurrency(calc.one_time_investment_cost || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Operating:</span>
                    <span className="font-medium">{formatCurrency(calc.monthly_automation_cost || 0)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-semibold">
                    <span>Monthly Savings:</span>
                    <span className="text-green-400">{formatCurrency(calc.net_monthly_savings || 0)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Narrative */}
        {narrative && (
          <Card>
            <CardHeader>
              <CardTitle>Business Case Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {narrative.currentStateAnalysis && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Current State Analysis</h3>
                  <div 
                    className="text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: narrative.currentStateAnalysis }}
                  />
                </div>
              )}
              
              {narrative.proposedSolution && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Proposed Solution</h3>
                  <div 
                    className="text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: narrative.proposedSolution }}
                  />
                </div>
              )}
              
              {narrative.financialImpact && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Financial Impact</h3>
                  <div 
                    className="text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: narrative.financialImpact }}
                  />
                </div>
              )}
              
              {narrative.recommendations && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Recommendations</h3>
                  <div 
                    className="text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: narrative.recommendations }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Case Study Section */}
        {caseStudy && (
          <Card className="border-blue-200 bg-blue-50/20">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <CardTitle>Case Study: Completed Project Results</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                {caseStudy.executiveSummary && (
                  <div className="p-4 bg-background rounded-lg border">
                    <h3 className="font-semibold mb-2">Executive Summary</h3>
                    <p className="text-muted-foreground">{caseStudy.executiveSummary}</p>
                  </div>
                )}
                
                {caseStudy.challenge && (
                  <div className="p-4 bg-background rounded-lg border">
                    <h3 className="font-semibold mb-3">{caseStudy.challenge.title}</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <h4 className="font-medium mb-1">Situation:</h4>
                        <p className="text-muted-foreground">{caseStudy.challenge.situation}</p>
                      </div>
                      {caseStudy.challenge.problems && (
                        <div>
                          <h4 className="font-medium mb-1">Problems:</h4>
                          <p className="text-muted-foreground">{caseStudy.challenge.problems}</p>
                        </div>
                      )}
                      {caseStudy.challenge.impact && (
                        <div>
                          <h4 className="font-medium mb-1">Impact:</h4>
                          <p className="text-muted-foreground">{caseStudy.challenge.impact}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => window.print()}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            <FileText className="w-4 h-4 mr-2" />
            Export as PDF
          </Button>
          
          <Button 
            onClick={() => {
              const shareUrl = window.location.href;
              navigator.clipboard.writeText(shareUrl).then(() => {
                toast({
                  title: "Link Copied",
                  description: "Shareable link copied to clipboard",
                });
              });
            }}
            variant="outline"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy Link
          </Button>
          
          <Button 
            onClick={() => window.location.href = '/'}
            variant="outline"
          >
            Create New Analysis
          </Button>
        </div>
      </div>
    </div>
  );
}
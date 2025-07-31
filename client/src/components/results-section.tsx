import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, FileSpreadsheet, Share, DollarSign, Calendar, TrendingUp, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InterviewState, BusinessCaseNarrative } from "@/types/interview";

interface ResultsSectionProps {
  interviewState: InterviewState;
  narrative: BusinessCaseNarrative | null;
}

export default function ResultsSection({ interviewState, narrative }: ResultsSectionProps) {
  const calc = interviewState.calculations;
  const { toast } = useToast();

  const handleConvertToCaseStudy = async () => {
    if (!interviewState.id) return;
    
    try {
      const caseStudyInterview = await apiRequest(`/api/interviews/${interviewState.id}/convert-to-case-study`, {
        method: 'POST'
      });
      
      // Navigate to the new case study
      window.location.href = `/#/interview/${caseStudyInterview.id}`;
      
      toast({
        title: "Case Study Created",
        description: "Successfully converted your proposal into a case study!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create case study. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) return "$0";
    return `$${value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  };

  const formatPercent = (value?: number) => {
    if (value === undefined || value === null) return "0%";
    return `${value.toFixed(1)}%`;
  };

  const formatMonths = (value?: number) => {
    if (value === undefined || value === null) return "0 months";
    return `${value.toFixed(1)} months`;
  };

  const getROIColor = (roi?: number) => {
    if (!roi) return "text-slate-600";
    if (roi > 200) return "text-green-600";
    if (roi > 100) return "text-blue-600";
    if (roi > 0) return "text-yellow-600";
    return "text-red-600";
  };

  if (!interviewState.isComplete || !narrative) {
    return null;
  }

  return (
    <Card className="mt-8">
      <CardHeader className="gradient-primary text-white">
        <CardTitle className="text-xl">Your IMPACT Business Case</CardTitle>
        <p className="text-white/80">Complete ROI analysis and narrative</p>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <DollarSign className="text-white" size={20} />
              </div>
              <h3 className="font-semibold text-green-800 mb-1">Monthly Savings</h3>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(calc.net_monthly_savings)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Calendar className="text-white" size={20} />
              </div>
              <h3 className="font-semibold text-blue-800 mb-1">Payback Period</h3>
              <p className="text-2xl font-bold text-blue-600">
                {formatMonths(calc.payback_period_months)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="text-white" size={20} />
              </div>
              <h3 className="font-semibold text-purple-800 mb-1">First Year ROI</h3>
              <p className={`text-2xl font-bold ${getROIColor(calc.first_year_roi_percent)}`}>
                {formatPercent(calc.first_year_roi_percent)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Business Case Narrative */}
        <Card className="bg-card border-border mb-6">
          <CardHeader>
            <CardTitle className="text-foreground">
              {narrative.title || 'Executive Summary'}
            </CardTitle>
            {narrative.executiveSummary && (
              <p className="text-muted-foreground text-sm mt-2">{narrative.executiveSummary}</p>
            )}
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Rich narrative sections for proposals */}
            {narrative.currentState && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.currentState.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Process Analysis:</h5>
                    <p className="text-muted-foreground">{narrative.currentState.process}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Labor Costs:</h5>
                    <p className="text-muted-foreground">{narrative.currentState.costs}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Risk Assessment:</h5>
                    <p className="text-muted-foreground">{narrative.currentState.risks}</p>
                  </div>
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded">
                    <h5 className="font-medium text-red-400 mb-2">Total Current Cost:</h5>
                    <p className="text-red-300 text-sm">{narrative.currentState.totalCost}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative.proposedSolution && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.proposedSolution.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Approach:</h5>
                    <p className="text-muted-foreground">{narrative.proposedSolution.approach}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Investment Required:</h5>
                    <p className="text-muted-foreground">{narrative.proposedSolution.investment}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Ongoing Operations:</h5>
                    <p className="text-muted-foreground">{narrative.proposedSolution.ongoing}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative.impactAnalysis && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.impactAnalysis.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded">
                    <h5 className="font-medium text-green-400 mb-2">Financial Savings:</h5>
                    <p className="text-green-300 text-sm">{narrative.impactAnalysis.savings}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded">
                    <h5 className="font-medium text-blue-400 mb-2">ROI Analysis:</h5>
                    <p className="text-blue-300 text-sm">{narrative.impactAnalysis.roi}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Additional Benefits:</h5>
                    <p className="text-muted-foreground">{narrative.impactAnalysis.benefits}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative.recommendation && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded">
                <h4 className="font-semibold text-primary mb-2">Recommendation:</h4>
                <p className="text-primary/90 text-sm">{narrative.recommendation}</p>
              </div>
            )}

            {/* Rich narrative sections for case studies */}
            {narrative.challenge && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.challenge.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Business Situation:</h5>
                    <p className="text-muted-foreground">{narrative.challenge.situation}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Problems Identified:</h5>
                    <p className="text-muted-foreground">{narrative.challenge.problems}</p>
                  </div>
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded">
                    <h5 className="font-medium text-red-400 mb-2">Business Impact:</h5>
                    <p className="text-red-300 text-sm">{narrative.challenge.impact}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative.solution && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.solution.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Implementation:</h5>
                    <p className="text-muted-foreground">{narrative.solution.deployment}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Operations:</h5>
                    <p className="text-muted-foreground">{narrative.solution.operation}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative.results && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.results.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded">
                    <h5 className="font-medium text-green-400 mb-2">Delivered Savings:</h5>
                    <p className="text-green-300 text-sm">{narrative.results.savings}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded">
                    <h5 className="font-medium text-blue-400 mb-2">Measured ROI:</h5>
                    <p className="text-blue-300 text-sm">{narrative.results.roi}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Additional Benefits:</h5>
                    <p className="text-muted-foreground">{narrative.results.benefits}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative.lessons && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded">
                <h4 className="font-semibold text-primary mb-2">Key Learnings:</h4>
                <p className="text-primary/90 text-sm">{narrative.lessons}</p>
              </div>
            )}

            {/* Legacy format fallback */}
            {!narrative.currentState && !narrative.challenge && (narrative.problem || narrative.solution || narrative.impact) && (
              <div className="space-y-4">
                {narrative.problem && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">The Problem:</h4>
                    <p className="text-muted-foreground">{narrative.problem}</p>
                  </div>
                )}
                
                {narrative.solution && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">The Solution:</h4>
                    <p className="text-muted-foreground">{narrative.solution}</p>
                  </div>
                )}
                
                {narrative.impact && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">The IMPACT:</h4>
                    <p className="text-muted-foreground">{narrative.impact}</p>
                  </div>
                )}
              </div>
            )}
            
            {/* Intangible Benefits */}
            <div className="mt-6 p-4 bg-primary/10 rounded-lg border border-primary/20">
              <h4 className="font-semibold text-primary mb-3">Additional Intangible Benefits:</h4>
              <ul className="text-primary/80 space-y-1 text-sm">
                <li>• Improved employee morale (freeing staff from tedious work)</li>
                <li>• Enhanced service quality and consistency</li>
                <li>• Increased security and compliance</li>
                <li>• Greater business scalability</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Breakdown */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-foreground">Detailed Financial Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-3">Current Costs (Monthly)</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Labor Cost:</span>
                    <span className="font-medium text-foreground">{formatCurrency(calc.monthly_time_cost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Risk/Error Cost:</span>
                    <span className="font-medium text-foreground">{formatCurrency(calc.total_monthly_risk_cost)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 font-semibold">
                    <span className="text-foreground">Total Manual Cost:</span>
                    <span className="text-red-400">{formatCurrency(calc.total_monthly_manual_cost)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-3">Automation Costs</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">One-time Investment:</span>
                    <span className="font-medium text-foreground">{formatCurrency(calc.one_time_investment_cost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Operating:</span>
                    <span className="font-medium text-foreground">{formatCurrency(calc.monthly_automation_cost)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 font-semibold">
                    <span className="text-foreground">Annual Savings:</span>
                    <span className="text-green-400">{formatCurrency(calc.annual_savings)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Button className="bg-red-500 hover:bg-red-600 text-white">
            <FileText className="w-4 h-4 mr-2" />
            Export as PDF
          </Button>
          <Button className="bg-green-500 hover:bg-green-600 text-white">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export to Excel
          </Button>
          <Button variant="outline">
            <Share className="w-4 h-4 mr-2" />
            Share Link
          </Button>
          
          {/* Convert to Case Study - only show for proposals */}
          {interviewState.userIntent === 'proposal' && (
            <Button 
              onClick={handleConvertToCaseStudy}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Copy className="w-4 h-4 mr-2" />
              Create Case Study
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, FileSpreadsheet, Share, DollarSign, Calendar, TrendingUp, Copy, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InterviewState } from "@/types/interview";
import { useState, useEffect } from "react";

interface ResultsSectionProps {
  interviewState: InterviewState;
  narrative: any;
  isLoadingNarrative?: boolean;
}

export default function ResultsSection({ interviewState, narrative, isLoadingNarrative = false }: ResultsSectionProps) {
  const calc = interviewState.calculations;
  const { toast } = useToast();
  const [caseStudy, setCaseStudy] = useState<any>(null);
  const [isGeneratingCaseStudy, setIsGeneratingCaseStudy] = useState(false);
  const [isNarrativeComplete, setIsNarrativeComplete] = useState(false);

  // Monitor narrative completion
  useEffect(() => {
    if (narrative && !isLoadingNarrative) {
      // Check if we have the main narrative sections
      const hasExecutiveSummary = narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY;
      const hasBusinessCase = narrative.BUSINESS_CASE_ANALYSIS || narrative.currentStateAnalysis;
      const hasSolution = narrative.PROPOSED_SOLUTION || narrative.proposedSolution;
      const hasRecommendations = narrative.RECOMMENDATIONS || narrative.recommendations;
      const hasFinancialImpact = narrative.FINANCIAL_IMPACT || narrative.financialImpact;
      
      if (hasExecutiveSummary && (hasBusinessCase || hasSolution || hasRecommendations || hasFinancialImpact)) {
        setIsNarrativeComplete(true);
      }
    }
  }, [narrative, isLoadingNarrative]);

  const handleConvertToCaseStudy = async () => {
    if (!interviewState.id) return;
    
    setIsGeneratingCaseStudy(true);
    
    try {
      const response = await apiRequest('POST', `/api/interviews/${interviewState.id}/case-study`);
      
      // Open case study in new tab instead of just setting state
      const caseStudyWindow = window.open('', '_blank');
      if (!caseStudyWindow) {
        toast({
          title: "Popup Blocked",
          description: "Please allow popups to view the case study in a new tab.",
          variant: "destructive",
        });
        return;
      }

      const caseStudyData = response.caseStudy;
      const calc = interviewState.calculations;
      
      // Create a complete case study page
      const caseStudyHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>IMPACT Automation Case Study</title>
  <style>
    body { font-family: 'Segoe UI', system-ui, sans-serif; line-height: 1.7; margin: 0; padding: 40px; background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: #e2e8f0; min-height: 100vh; }
    .container { max-width: 900px; margin: 0 auto; background: rgba(30, 41, 59, 0.8); backdrop-filter: blur(10px); padding: 40px; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
    .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #06b6d4; padding-bottom: 30px; }
    .header h1 { font-size: 2.5rem; font-weight: 700; color: #06b6d4; margin: 0; text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
    .header .subtitle { font-size: 1.2rem; color: #94a3b8; margin-top: 10px; }
    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin: 30px 0; }
    .metric-card { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 25px; border-radius: 12px; text-align: center; border: 1px solid #334155; box-shadow: 0 8px 16px rgba(0,0,0,0.2); }
    .metric-value { font-size: 2rem; font-weight: 800; margin-bottom: 8px; }
    .metric-label { font-size: 0.9rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
    .savings { color: #10b981; }
    .roi { color: #3b82f6; }
    .payback { color: #f59e0b; }
    .annual { color: #8b5cf6; }
    .section { margin: 40px 0; padding: 30px; background: rgba(15, 23, 42, 0.6); border-radius: 12px; border-left: 4px solid #06b6d4; }
    .section-title { font-size: 1.8rem; font-weight: 600; color: #06b6d4; margin-bottom: 20px; }
    .narrative { font-size: 1.1rem; line-height: 1.8; color: #cbd5e1; }
    .narrative strong { color: #e2e8f0; font-weight: 600; }
    .highlight { background: linear-gradient(135deg, #065f46 0%, #047857 100%); padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
    .success-badge { display: inline-block; background: #059669; color: white; padding: 8px 16px; border-radius: 20px; font-size: 0.9rem; font-weight: 600; margin-bottom: 20px; }
    @media print { body { background: white; color: black; } .container { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎯 Automation Success Story</h1>
      <div class="subtitle">IMPACT Framework Case Study: ${interviewState.responses?.processDescription || 'Business Process Automation'}</div>
      <div class="success-badge">✅ Project Completed Successfully</div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-value savings">$${Math.round(calc?.net_monthly_savings || 0).toLocaleString()}</div>
        <div class="metric-label">Monthly Savings Achieved</div>
      </div>
      <div class="metric-card">
        <div class="metric-value roi">${Math.round(calc?.first_year_roi_percent || 0)}%</div>
        <div class="metric-label">Actual ROI Delivered</div>
      </div>
      <div class="metric-card">
        <div class="metric-value payback">${(calc?.payback_period_months || 0).toFixed(1)} mo</div>
        <div class="metric-label">Payback Period</div>
      </div>
      <div class="metric-card">
        <div class="metric-value annual">$${Math.round(calc?.annual_savings || 0).toLocaleString()}</div>
        <div class="metric-label">Annual Impact</div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Project Results Summary</div>
      <div class="narrative">
        ${caseStudyData?.narrative || `We successfully automated the ${interviewState.responses?.processDescription || 'manual process'}, delivering exceptional results that exceeded expectations. The implementation was completed on time and budget, immediately delivering the projected savings of <strong>$${Math.round(calc?.net_monthly_savings || 0).toLocaleString()} per month</strong> while eliminating manual errors and improving operational efficiency.

        <div class="highlight">
          <strong>Key Achievement:</strong> This automation project delivered a remarkable <strong>${Math.round(calc?.first_year_roi_percent || 0)}% return on investment</strong> in the first year, paying for itself in just <strong>${(calc?.payback_period_months || 0).toFixed(1)} months</strong>.
        </div>

        The project eliminated <strong>${Math.round((calc?.monthly_time_cost || 0) / (calc?.primary_employee_hourly_rate || 1))} hours</strong> of manual work per month, allowing our team to focus on higher-value strategic activities. Error rates dropped to near zero, and process consistency improved dramatically.

        This successful automation demonstrates the power of the IMPACT methodology in identifying, measuring, planning, assessing, calculating, and tracking automation opportunities that deliver real business value.`}
      </div>
    </div>
  </div>
</body>
</html>`;

      caseStudyWindow.document.write(caseStudyHtml);
      caseStudyWindow.document.close();
      
      toast({
        title: "Case Study Generated",
        description: "Successfully opened case study in new tab showing completed project results!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate case study. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingCaseStudy(false);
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

  // Show results if interview has calculations (even if narrative is still loading)
  if (!interviewState.calculations?.net_monthly_savings) {
    return null;
  }

  return (
    <Card className="mt-8 max-w-6xl mx-auto">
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
            <CardTitle className="text-foreground flex items-center gap-2">
              {narrative?.title || 'Executive Summary'}
              {(isLoadingNarrative || !isNarrativeComplete) && (
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              )}
            </CardTitle>
            
            {/* Loading state */}
            {isLoadingNarrative && !narrative && (
              <div className="flex items-center gap-3 mt-4 p-4 bg-primary/10 rounded-lg">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-primary">Generating comprehensive business case narrative...</span>
              </div>
            )}
            
            {/* Executive Summary */}
            {(narrative?.executiveSummary || narrative?.EXECUTIVE_SUMMARY) && (
              <div className="text-slate-100 dark:text-slate-100 text-base mt-4 whitespace-pre-line leading-relaxed"
                   dangerouslySetInnerHTML={{
                     __html: (typeof (narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY) === 'string' 
                       ? (narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY)
                       : typeof (narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY) === 'object'
                       ? Object.values(narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY).join('\n\n')
                       : JSON.stringify(narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY))
                       .replace(/\*\*\$([0-9,]+)\*\*/g, '<strong class="text-green-400 font-bold text-lg">$$$1</strong>')
                       .replace(/\*\*([0-9,]+\.?[0-9]*%?)\*\*/g, '<strong class="text-blue-400 font-bold text-lg">$1</strong>')
                       .replace(/\*\*([0-9,]+\.?[0-9]*)\s*(months?|mo)\*\*/g, '<strong class="text-orange-400 font-bold text-lg">$1 $2</strong>')
                       .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
                       .replace(/\*\*OPENING:\*\*|\*\*APPROACH:\*\*|\*\*INVESTMENT REQUIRED:\*\*|\*\*ONGOING OPERATIONS:\*\*|\*\*FINANCIAL IMPACT:\*\*|\*\*CLOSING:\*\*/g, '')
                       .replace(/\n/g, '<br>')
                   }}
              />
            )}
            
            {/* Partial loading indicators */}
            {!isNarrativeComplete && narrative && (
              <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-400 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Completing narrative sections...</span>
                </div>
              </div>
            )}
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Rich narrative sections for proposals */}
            {narrative?.currentState && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.currentState.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Process Analysis:</h5>
                    <div className="text-muted-foreground prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.currentState.process === 'string' ? narrative.currentState.process : JSON.stringify(narrative.currentState.process))
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Labor Costs:</h5>
                    <div className="text-muted-foreground prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.currentState.costs === 'string' ? narrative.currentState.costs : JSON.stringify(narrative.currentState.costs))
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Risk Assessment:</h5>
                    <div className="text-muted-foreground prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.currentState.risks === 'string' ? narrative.currentState.risks : JSON.stringify(narrative.currentState.risks))
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded">
                    <h5 className="font-medium text-red-400 mb-2">Total Current Cost:</h5>
                    <p className="text-red-300 text-sm">{typeof narrative.currentState.totalCost === 'string' ? narrative.currentState.totalCost : JSON.stringify(narrative.currentState.totalCost)}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative?.proposedSolution && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.proposedSolution.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Approach:</h5>
                    <p className="text-muted-foreground">{typeof narrative.proposedSolution.approach === 'string' ? narrative.proposedSolution.approach : JSON.stringify(narrative.proposedSolution.approach)}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Investment Required:</h5>
                    <p className="text-muted-foreground">{typeof narrative.proposedSolution.investment === 'string' ? narrative.proposedSolution.investment : JSON.stringify(narrative.proposedSolution.investment)}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Ongoing Operations:</h5>
                    <p className="text-muted-foreground">{typeof narrative.proposedSolution.ongoing === 'string' ? narrative.proposedSolution.ongoing : JSON.stringify(narrative.proposedSolution.ongoing)}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative?.impactAnalysis && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.impactAnalysis.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded">
                    <h5 className="font-medium text-green-400 mb-2">Financial Savings:</h5>
                    <p className="text-green-300 text-sm">{typeof narrative.impactAnalysis.savings === 'string' ? narrative.impactAnalysis.savings : JSON.stringify(narrative.impactAnalysis.savings)}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded">
                    <h5 className="font-medium text-blue-400 mb-2">ROI Analysis:</h5>
                    <p className="text-blue-300 text-sm">{typeof narrative.impactAnalysis.roi === 'string' ? narrative.impactAnalysis.roi : JSON.stringify(narrative.impactAnalysis.roi)}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Additional Benefits:</h5>
                    <p className="text-muted-foreground">{typeof narrative.impactAnalysis.benefits === 'string' ? narrative.impactAnalysis.benefits : JSON.stringify(narrative.impactAnalysis.benefits)}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative?.recommendation && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded">
                <h4 className="font-semibold text-primary mb-2">Recommendation:</h4>
                <p className="text-primary/90 text-sm">{typeof narrative.recommendation === 'string' ? narrative.recommendation : JSON.stringify(narrative.recommendation)}</p>
              </div>
            )}

            {/* Rich narrative sections for case studies */}
            {narrative?.challenge && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.challenge.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Business Situation:</h5>
                    <p className="text-muted-foreground">{typeof narrative.challenge.situation === 'string' ? narrative.challenge.situation : JSON.stringify(narrative.challenge.situation)}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Problems Identified:</h5>
                    <p className="text-muted-foreground">{typeof narrative.challenge.problems === 'string' ? narrative.challenge.problems : JSON.stringify(narrative.challenge.problems)}</p>
                  </div>
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded">
                    <h5 className="font-medium text-red-400 mb-2">Business Impact:</h5>
                    <p className="text-red-300 text-sm">{typeof narrative.challenge.impact === 'string' ? narrative.challenge.impact : JSON.stringify(narrative.challenge.impact)}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative?.solution && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.solution.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Implementation:</h5>
                    <p className="text-muted-foreground">{typeof narrative.solution.deployment === 'string' ? narrative.solution.deployment : JSON.stringify(narrative.solution.deployment)}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Operations:</h5>
                    <p className="text-muted-foreground">{typeof narrative.solution.operation === 'string' ? narrative.solution.operation : JSON.stringify(narrative.solution.operation)}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative?.results && (
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground text-lg">{narrative.results.title}</h4>
                <div className="grid gap-4 text-sm">
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded">
                    <h5 className="font-medium text-green-400 mb-2">Delivered Savings:</h5>
                    <p className="text-green-300 text-sm">{typeof narrative.results.savings === 'string' ? narrative.results.savings : JSON.stringify(narrative.results.savings)}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded">
                    <h5 className="font-medium text-blue-400 mb-2">Measured ROI:</h5>
                    <p className="text-blue-300 text-sm">{typeof narrative.results.roi === 'string' ? narrative.results.roi : JSON.stringify(narrative.results.roi)}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Additional Benefits:</h5>
                    <p className="text-muted-foreground">{typeof narrative.results.benefits === 'string' ? narrative.results.benefits : JSON.stringify(narrative.results.benefits)}</p>
                  </div>
                </div>
              </div>
            )}

            {narrative?.lessons && (
              <div className="p-4 bg-primary/10 border border-primary/20 rounded">
                <h4 className="font-semibold text-primary mb-2">Key Learnings:</h4>
                <p className="text-primary/90 text-sm">{typeof narrative.lessons === 'string' ? narrative.lessons : JSON.stringify(narrative.lessons)}</p>
              </div>
            )}

            {/* Show loading state or narrative sections */}
            {(isLoadingNarrative || !isNarrativeComplete) && !narrative && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-6 bg-primary/10 rounded-lg">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <div>
                    <h4 className="font-semibold text-primary">Generating Business Case Narrative</h4>
                    <p className="text-primary/80 text-sm">Creating comprehensive analysis with executive summary, business case, solution overview, and financial projections...</p>
                  </div>
                </div>
              </div>
            )}

            {/* Current AI format with reordered sections */}
            {!narrative?.currentState && !narrative?.challenge && (narrative?.EXECUTIVE_SUMMARY || narrative?.BUSINESS_CASE_ANALYSIS || narrative?.PROPOSED_SOLUTION) && (
              <div className="space-y-4">
                {narrative?.BUSINESS_CASE_ANALYSIS && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Business Case Analysis</h4>
                    <div className="text-muted-foreground prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.BUSINESS_CASE_ANALYSIS === 'string' ? narrative.BUSINESS_CASE_ANALYSIS : JSON.stringify(narrative.BUSINESS_CASE_ANALYSIS))
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                )}
                
                {narrative?.PROPOSED_SOLUTION && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Proposed Solution</h4>
                    <div className="text-muted-foreground prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.PROPOSED_SOLUTION === 'string' ? narrative.PROPOSED_SOLUTION : JSON.stringify(narrative.PROPOSED_SOLUTION))
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                )}
                
                {narrative?.RECOMMENDATIONS && (
                  <div className="p-4 bg-primary/10 border border-primary/20 rounded">
                    <h4 className="font-semibold text-primary mb-2">Executive Recommendations</h4>
                    <div className="text-primary/90 text-sm prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.RECOMMENDATIONS === 'string' ? narrative.RECOMMENDATIONS : JSON.stringify(narrative.RECOMMENDATIONS))
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                )}
                
                {narrative?.FINANCIAL_IMPACT && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Financial Impact & ROI Analysis</h4>
                    <div className="text-muted-foreground prose prose-sm max-w-none"
                         dangerouslySetInnerHTML={{
                           __html: (typeof narrative.FINANCIAL_IMPACT === 'string' ? narrative.FINANCIAL_IMPACT : JSON.stringify(narrative.FINANCIAL_IMPACT))
                             .replace(/\*\*\$([0-9,]+)\*\*/g, '<strong class="text-green-400">$$$1</strong>')
                             .replace(/\*\*([0-9,]+\.?[0-9]*%?)\*\*/g, '<strong class="text-blue-400">$1</strong>')
                             .replace(/\*\*([0-9,]+\.?[0-9]*)\s*(months?|mo)\*\*/g, '<strong class="text-orange-400">$1 $2</strong>')
                             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                             .replace(/\n/g, '<br>')
                         }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Legacy format fallback */}
            {!narrative?.currentState && !narrative?.challenge && !narrative?.EXECUTIVE_SUMMARY && (narrative?.problem || narrative?.solution_simple || narrative?.impact_simple) && (
              <div className="space-y-4">
                {narrative?.problem && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">The Problem:</h4>
                    <p className="text-muted-foreground">{typeof narrative.problem === 'string' ? narrative.problem : JSON.stringify(narrative.problem)}</p>
                  </div>
                )}
                
                {narrative?.solution_simple && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">The Solution:</h4>
                    <p className="text-muted-foreground">{typeof narrative.solution_simple === 'string' ? narrative.solution_simple : JSON.stringify(narrative.solution_simple)}</p>
                  </div>
                )}
                
                {narrative?.impact_simple && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">The IMPACT:</h4>
                    <p className="text-muted-foreground">{typeof narrative.impact_simple === 'string' ? narrative.impact_simple : JSON.stringify(narrative.impact_simple)}</p>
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
                <h4 className="font-semibold text-foreground mb-3">Investment & Returns</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Upfront Investment:</span>
                    <span className="font-medium text-foreground">{formatCurrency(calc.one_time_investment_cost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Operating:</span>
                    <span className="font-medium text-foreground">{formatCurrency(calc.monthly_automation_cost || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Savings:</span>
                    <span className="font-medium text-green-400">{formatCurrency(calc.net_monthly_savings)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 font-semibold">
                    <span className="text-foreground">Annual ROI:</span>
                    <span className="text-green-400">{formatCurrency(calc.annual_savings)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 justify-between items-start mb-6">
          <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => {
              // Create a new window for PDF export with only the business case content
              const printWindow = window.open('', '_blank');
              if (!printWindow) return;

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

              const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <title>IMPACT Business Case Analysis</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; color: #333; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
    .metrics-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
    .metric-card { border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; text-align: center; }
    .metric-value { font-size: 24px; font-weight: bold; color: #1f2937; }
    .metric-label { font-size: 14px; color: #6b7280; margin-top: 5px; }
    .section { margin: 30px 0; page-break-inside: avoid; }
    .section-title { font-size: 18px; font-weight: bold; color: #1f2937; margin-bottom: 15px; border-left: 4px solid #2563eb; padding-left: 15px; }
    .cost-breakdown { display: grid; grid-template-columns: repeat(2, 1fr); gap: 30px; margin: 20px 0; }
    .cost-category { border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; }
    .cost-item { display: flex; justify-content: space-between; margin: 10px 0; padding: 5px 0; }
    .cost-total { border-top: 2px solid #374151; margin-top: 10px; padding-top: 10px; font-weight: bold; }
    @media print { body { margin: 0; } .page-break { page-break-before: always; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>IMPACT Business Case Analysis</h1>
    <h2>${interviewState.responses.process_description || 'Automation Project'}</h2>
    <p>Generated on ${new Date().toLocaleDateString()}</p>
  </div>

  <div class="section">
    <h2 class="section-title">Executive Summary</h2>
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-value" style="color: #059669;">${formatCurrency(calc.net_monthly_savings)}</div>
        <div class="metric-label">Monthly Savings</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" style="color: #2563eb;">${formatCurrency(calc.annual_savings)}</div>
        <div class="metric-label">Annual Savings</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" style="color: #7c3aed;">${formatPercent(calc.first_year_roi_percent)}</div>
        <div class="metric-label">ROI</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" style="color: #0d9488;">${formatMonths(calc.payback_period_months)}</div>
        <div class="metric-label">Payback Period</div>
      </div>
    </div>
    ${narrative?.executiveSummary ? `<p><strong>Summary:</strong> ${narrative.executiveSummary}</p>` : ''}
  </div>

  <div class="section">
    <h2 class="section-title">Financial Analysis</h2>
    <div class="cost-breakdown">
      <div class="cost-category">
        <h3>Current Manual Costs</h3>
        <div class="cost-item">
          <span>Monthly Labor Cost:</span>
          <span>${formatCurrency(calc.monthly_time_cost)}</span>
        </div>
        <div class="cost-item">
          <span>Monthly Risk Cost:</span>
          <span>${formatCurrency(calc.total_monthly_risk_cost)}</span>
        </div>
        <div class="cost-item cost-total">
          <span>Total Monthly Cost:</span>
          <span style="color: #dc2626;">${formatCurrency(calc.total_monthly_manual_cost)}</span>
        </div>
      </div>
      
      <div class="cost-category">
        <h3>Automation Investment</h3>
        <div class="cost-item">
          <span>Upfront Investment:</span>
          <span>${formatCurrency(calc.one_time_investment_cost)}</span>
        </div>
        <div class="cost-item">
          <span>Monthly Operating:</span>
          <span>${formatCurrency(calc.monthly_automation_cost)}</span>
        </div>
        <div class="cost-item cost-total">
          <span>Monthly Savings:</span>
          <span style="color: #059669;">${formatCurrency(calc.net_monthly_savings)}</span>
        </div>
      </div>
    </div>
  </div>

  ${narrative ? `
  <div class="section page-break">
    <h2 class="section-title">Business Case Details</h2>
    ${narrative.currentStateAnalysis ? `
      <h3>Current State Analysis</h3>
      <p>${narrative.currentStateAnalysis}</p>
    ` : ''}
    ${narrative.proposedSolution ? `
      <h3>Proposed Solution</h3>
      <p>${narrative.proposedSolution}</p>
    ` : ''}
    ${narrative.financialImpact ? `
      <h3>Financial Impact</h3>
      <p>${narrative.financialImpact}</p>
    ` : ''}
    ${narrative.recommendations ? `
      <h3>Recommendations</h3>
      <p>${narrative.recommendations}</p>
    ` : ''}
  </div>
  ` : ''}

  <div class="section">
    <h2 class="section-title">Implementation Roadmap</h2>
    <p><strong>Investment Required:</strong> ${formatCurrency(calc.one_time_investment_cost)} upfront</p>
    <p><strong>Monthly Operating Costs:</strong> ${formatCurrency(calc.monthly_automation_cost)}</p>
    <p><strong>Expected Payback:</strong> ${formatMonths(calc.payback_period_months)}</p>
    <p><strong>First Year ROI:</strong> ${formatPercent(calc.first_year_roi_percent)}</p>
  </div>
</body>
</html>`;

              printWindow.document.write(htmlContent);
              printWindow.document.close();
              
              // Wait for content to load then print
              printWindow.onload = () => {
                setTimeout(() => {
                  printWindow.print();
                  printWindow.close();
                }, 500);
              };

              toast({
                title: "PDF Export Ready",
                description: "Business case opened in new window for PDF export",
              });
            }}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            <FileText className="w-4 h-4 mr-2" />
            Export as PDF
          </Button>
          <Button 
            onClick={() => {
              // Create Excel-compatible data with proper formatting
              const excelData = [
                ['IMPACT Business Case Analysis', ''],
                ['Process Description', interviewState.responses.process_description || 'Automation Project'],
                ['Generated Date', new Date().toLocaleDateString()],
                ['', ''],
                ['CURRENT STATE COSTS', ''],
                ['Monthly Manual Labor Cost', formatCurrency(calc.monthly_time_cost || 0)],
                ['Monthly Risk/Error Cost', formatCurrency(calc.total_monthly_risk_cost || 0)],
                ['Total Monthly Manual Cost', formatCurrency(calc.total_monthly_manual_cost || 0)],
                ['', ''],
                ['AUTOMATION INVESTMENT', ''],
                ['One-time Implementation Cost', formatCurrency(calc.one_time_investment_cost || 0)],
                ['Monthly Automation Cost', formatCurrency(calc.monthly_automation_cost || 0)],
                ['', ''],
                ['FINANCIAL RETURNS', ''],
                ['Net Monthly Savings', formatCurrency(calc.net_monthly_savings || 0)],
                ['Annual Savings', formatCurrency(calc.annual_savings || 0)],
                ['First Year ROI', formatPercent(calc.first_year_roi_percent || 0)],
                ['Payback Period', formatMonths(calc.payback_period_months || 0)],
                ['', ''],
                ['PROCESS DETAILS', ''],
                ['Time per Task', interviewState.responses.manual_time_per_task || 'N/A'],
                ['Frequency per Month', interviewState.responses.task_frequency_per_month || 'N/A'],
                ['Employee Hourly Rate', formatCurrency(calc.primary_employee_hourly_rate || 0)],
                ['Error Rate', interviewState.responses.error_frequency || 'N/A'],
                ['Rework Time per Error', interviewState.responses.fixing_errors || 'N/A']
              ];
              
              // Convert to CSV format for Excel compatibility
              const csvContent = excelData.map(row => 
                row.map(cell => 
                  typeof cell === 'string' && cell.includes(',') ? `"${cell}"` : cell
                ).join(',')
              ).join('\n');
              
              // Add BOM for proper Excel encoding
              const bom = '\uFEFF';
              const blob = new Blob([bom + csvContent], { 
                type: 'text/csv;charset=utf-8' 
              });
              
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `IMPACT-Business-Case-${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
              window.URL.revokeObjectURL(url);
              
              toast({
                title: "Excel Export Complete",
                description: "Business case data exported as Excel-compatible CSV file",
              });
            }}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export to Excel
          </Button>
          </div>
          
          <Button 
            onClick={async () => {
              try {
                const response = await apiRequest('POST', `/api/interviews/${interviewState.id}/share`, {
                  narrative,
                  caseStudy
                });
                
                // Copy the shareable URL to clipboard
                await navigator.clipboard.writeText(response.shareUrl);
                
                toast({
                  title: "Shareable Link Created",
                  description: `Link copied to clipboard: ${response.shareUrl}`,
                });
              } catch (error) {
                // Fallback to summary copy if save fails
                const shareableContent = `IMPACT Business Case Analysis

Process: ${interviewState.responses.process_description || 'Automation Project'}
Generated: ${new Date().toLocaleDateString()}

💰 FINANCIAL IMPACT:
• Monthly Savings: ${formatCurrency(calc.net_monthly_savings || 0)}
• Annual Savings: ${formatCurrency(calc.annual_savings || 0)}
• ROI: ${formatPercent(calc.first_year_roi_percent || 0)}
• Payback Period: ${formatMonths(calc.payback_period_months || 0)}

📊 COST BREAKDOWN:
• Current Monthly Manual Cost: ${formatCurrency(calc.total_monthly_manual_cost || 0)}
• Implementation Investment: ${formatCurrency(calc.one_time_investment_cost || 0)}
• Monthly Automation Cost: ${formatCurrency(calc.monthly_automation_cost || 0)}

${narrative ? `
📋 EXECUTIVE SUMMARY:
${narrative.executiveSummary}

🎯 KEY RECOMMENDATIONS:
${narrative.recommendations}
` : ''}

Generated by IMPACT Business Case Builder`;

                try {
                  await navigator.clipboard.writeText(shareableContent);
                  toast({
                    title: "Business Case Copied",
                    description: "Complete business case summary copied to clipboard for sharing",
                  });
                } catch (clipboardError) {
                  // Final fallback for older browsers
                  const textArea = document.createElement('textarea');
                  textArea.value = shareableContent;
                  document.body.appendChild(textArea);
                  textArea.select();
                  document.execCommand('copy');
                  document.body.removeChild(textArea);
                  
                  toast({
                    title: "Business Case Copied",
                    description: "Complete business case summary copied to clipboard for sharing",
                  });
                }
              }
            }}
            variant="outline"
          >
            <Share className="w-4 h-4 mr-2" />
            Save & Share Link
          </Button>
        </div>
          
        {/* Convert to Case Study - only show for proposals */}
        {interviewState.userIntent === 'proposal' && !caseStudy && (
            <Button 
              onClick={handleConvertToCaseStudy}
              disabled={isGeneratingCaseStudy}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Copy className="w-4 h-4 mr-2" />
              {isGeneratingCaseStudy ? 'Generating...' : 'Create Case Study'}
            </Button>
          )}
        
        {/* Case Study Section - only show for proposals */}
        {caseStudy && (
          <Card className="mt-8 border-blue-200 bg-blue-50/50">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <CardTitle className="text-xl">{caseStudy.title}</CardTitle>
              <p className="text-blue-100 text-sm">Completed project case study analysis</p>
            </CardHeader>
            
            <CardContent className="p-6">
              <div className="prose prose-sm max-w-none">
                <div className="mb-6 p-4 bg-white rounded-lg border border-blue-200">
                  <h3 className="text-blue-800 font-semibold mb-2">Executive Summary</h3>
                  <p className="text-slate-700">{caseStudy.executiveSummary}</p>
                </div>
                
                <div className="space-y-6">
                  {caseStudy.challenge && (
                    <div className="bg-white rounded-lg border border-blue-200 p-4">
                      <h3 className="text-blue-800 font-semibold mb-3">{caseStudy.challenge.title}</h3>
                      <div className="space-y-3 text-sm">
                        <div>
                          <h4 className="font-medium text-slate-800 mb-1">Situation:</h4>
                          <p className="text-slate-600">{caseStudy.challenge.situation}</p>
                        </div>
                        <div>
                          <h4 className="font-medium text-slate-800 mb-1">Problems:</h4>
                          <p className="text-slate-600">{caseStudy.challenge.problems}</p>
                        </div>
                        <div className="p-3 bg-red-50 border border-red-200 rounded">
                          <h4 className="font-medium text-red-800 mb-1">Impact:</h4>
                          <p className="text-red-700 text-sm">{caseStudy.challenge.impact}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {caseStudy.solution && (
                    <div className="bg-white rounded-lg border border-blue-200 p-4">
                      <h3 className="text-blue-800 font-semibold mb-3">{caseStudy.solution.title}</h3>
                      <div className="space-y-3 text-sm">
                        <div>
                          <h4 className="font-medium text-slate-800 mb-1">Deployment:</h4>
                          <p className="text-slate-600">{caseStudy.solution.deployment}</p>
                        </div>
                        <div>
                          <h4 className="font-medium text-slate-800 mb-1">Operation:</h4>
                          <p className="text-slate-600">{caseStudy.solution.operation}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {caseStudy.results && (
                    <div className="bg-white rounded-lg border border-blue-200 p-4">
                      <h3 className="text-blue-800 font-semibold mb-3">{caseStudy.results.title}</h3>
                      <div className="space-y-3 text-sm">
                        <div className="p-3 bg-green-50 border border-green-200 rounded">
                          <h4 className="font-medium text-green-800 mb-1">Savings Achieved:</h4>
                          <p className="text-green-700 text-sm">{caseStudy.results.savings}</p>
                        </div>
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                          <h4 className="font-medium text-blue-800 mb-1">ROI Measured:</h4>
                          <p className="text-blue-700 text-sm">{caseStudy.results.roi}</p>
                        </div>
                        <div>
                          <h4 className="font-medium text-slate-800 mb-1">Additional Benefits:</h4>
                          <p className="text-slate-600">{caseStudy.results.benefits}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {caseStudy.lessons && (
                    <div className="bg-white rounded-lg border border-blue-200 p-4">
                      <h3 className="text-blue-800 font-semibold mb-3">Key Learnings</h3>
                      <p className="text-slate-600 text-sm">{caseStudy.lessons}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}

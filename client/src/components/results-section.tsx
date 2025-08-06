import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, FileSpreadsheet, Share, DollarSign, Calendar, TrendingUp, Copy, Loader2, RotateCcw } from "lucide-react";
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

  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) return "$0";
    // Check if the number has meaningful decimals
    const hasDecimals = (value % 1) !== 0;
    if (hasDecimals) {
      return `$${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
    } else {
      return `$${value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
    }
  };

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

  const handleExportToPDF = () => {
    if (!narrative || !calc) {
      toast({
        title: "Export Not Ready",
        description: "Please generate the business case first.",
        variant: "destructive",
      });
      return;
    }

    // Create a new window for the PDF export
    const exportWindow = window.open('', '_blank');
    if (!exportWindow) {
      toast({
        title: "Popup Blocked",
        description: "Please allow popups to export to PDF.",
        variant: "destructive",
      });
      return;
    }

    const processName = interviewState.processName || 'Business Process Automation';
    const isInternal = interviewState.responses?.automationType === 'internal';
    const isCaseStudy = interviewState.userIntent === 'case_study';
    
    // Create a clean, printable HTML document
    const printableHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>IMPACT Business Case - ${processName}</title>
  <meta charset="utf-8">
  <style>
    @page {
      size: A4;
      margin: 0.75in;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', 'Arial', sans-serif;
      font-size: 11pt;
      line-height: 1.4;
      color: #1a1a1a;
      background: white;
      max-width: 100%;
    }
    
    .container {
      max-width: 100%;
      margin: 0;
      padding: 0;
    }
    
    .header {
      text-align: center;
      margin-bottom: 24pt;
      padding-bottom: 16pt;
      border-bottom: 2pt solid #06b6d4;
    }
    
    .header h1 {
      font-size: 20pt;
      font-weight: bold;
      color: #1a1a1a;
      margin-bottom: 8pt;
    }
    
    .header .subtitle {
      font-size: 12pt;
      color: #666;
      margin-bottom: 4pt;
    }
    
    .metrics-summary {
      background: #f8f9fa;
      border: 1pt solid #e9ecef;
      border-radius: 4pt;
      padding: 12pt;
      margin: 16pt 0;
      text-align: center;
    }
    
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12pt;
      margin: 12pt 0;
    }
    
    .metric-item {
      text-align: center;
    }
    
    .metric-value {
      font-size: 14pt;
      font-weight: bold;
      color: #06b6d4;
      display: block;
    }
    
    .metric-label {
      font-size: 9pt;
      color: #666;
      margin-top: 2pt;
    }
    
    .section {
      margin: 20pt 0;
      page-break-inside: avoid;
    }
    
    .section-title {
      font-size: 14pt;
      font-weight: bold;
      color: #1a1a1a;
      margin-bottom: 8pt;
      padding-bottom: 4pt;
      border-bottom: 1pt solid #dee2e6;
    }
    
    .section-content {
      font-size: 11pt;
      line-height: 1.5;
    }
    
    .section-content p {
      margin-bottom: 8pt;
    }
    
    .section-content ul {
      margin: 8pt 0 8pt 16pt;
    }
    
    .section-content li {
      margin-bottom: 4pt;
    }
    
    .section-content strong {
      font-weight: bold;
      color: #1a1a1a;
    }
    
    .footer {
      margin-top: 24pt;
      padding-top: 12pt;
      border-top: 1pt solid #dee2e6;
      text-align: center;
      font-size: 9pt;
      color: #666;
    }
    
    @media print {
      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      
      .metrics-summary {
        background: #f8f9fa !important;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${isCaseStudy ? 'IMPACT Automation Case Study' : 'IMPACT Business Case Analysis'}</h1>
      <div class="subtitle">${processName}</div>
      <div class="subtitle">${isInternal ? 'Internal Process Automation' : 'Client Process Automation'}${isCaseStudy ? ' - Completed Project' : ''}</div>
    </div>

    <div class="metrics-summary">
      <div class="metrics-grid">
        <div class="metric-item">
          <span class="metric-value">$${(calc.annual_savings || 0).toLocaleString()}</span>
          <div class="metric-label">Annual Savings</div>
        </div>
        <div class="metric-item">
          <span class="metric-value">${(calc.payback_period_months || 0).toFixed(1)} mo</span>
          <div class="metric-label">Payback Period</div>
        </div>
        <div class="metric-item">
          <span class="metric-value">${(calc.first_year_roi_percent || 0)}%</span>
          <div class="metric-label">First Year ROI</div>
        </div>
        <div class="metric-item">
          <span class="metric-value">$${(calc.one_time_investment_cost || 0).toLocaleString()}</span>
          <div class="metric-label">Total Investment</div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">${isCaseStudy ? 'Project Results Summary' : 'Executive Summary'}</div>
      <div class="section-content">
        ${narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY || 'Executive summary not available.'}
      </div>
    </div>

    <div class="section">
      <div class="section-title">${isCaseStudy ? 'The Challenge We Solved' : 'Current State Analysis'}</div>
      <div class="section-content">
        ${narrative.currentStateAnalysis || narrative.BUSINESS_CASE_ANALYSIS || 'Analysis not available.'}
      </div>
    </div>

    <div class="section">
      <div class="section-title">${isCaseStudy ? 'How We Implemented the Solution' : 'Proposed Solution'}</div>
      <div class="section-content">
        ${narrative.proposedSolution || narrative.PROPOSED_SOLUTION || 'Solution details not available.'}
      </div>
    </div>

    <div class="section">
      <div class="section-title">${isCaseStudy ? 'ROI & Benefits Delivered' : 'Financial Impact & ROI Analysis'}</div>
      <div class="section-content">
        ${narrative.financialImpact || narrative.futureState || narrative.FINANCIAL_IMPACT || 'Financial analysis not available.'}
      </div>
    </div>

    <div class="footer">
      Generated by IMPACT Business Case Builder • ${new Date().toLocaleDateString()}
    </div>
  </div>
</body>
</html>`;

    exportWindow.document.write(printableHtml);
    exportWindow.document.close();
    
    // Wait a moment for content to load, then trigger print
    setTimeout(() => {
      exportWindow.print();
    }, 500);
  };

  const handleConvertToCaseStudy = async () => {
    if (!interviewState.id || isGeneratingCaseStudy) return;
    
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
    body { font-family: 'Segoe UI', system-ui, sans-serif; line-height: 1.7; margin: 0; padding: 40px; background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: #f8fafc; min-height: 100vh; }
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

        {/* Complete Business Case Analysis Document */}
        <div className="space-y-6">
          {/* Loading state */}
          {isLoadingNarrative && !narrative && (
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-lg">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="text-primary">Generating comprehensive business case narrative...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Executive Summary Section */}
          {(narrative?.executiveSummary || narrative?.EXECUTIVE_SUMMARY) && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2 text-xl">
                  <FileText className="h-5 w-5 text-primary" />
                  {interviewState.userIntent === 'case_study' ? 'Project Results Summary' : 'Executive Summary'}
                  {(isLoadingNarrative || !isNarrativeComplete) && (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-slate-100 text-base leading-relaxed prose prose-slate max-w-none prose-headings:text-slate-100 prose-strong:text-slate-100 prose-ul:text-slate-100 prose-li:text-slate-100"
                     dangerouslySetInnerHTML={{
                       __html: (typeof (narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY) === 'string' 
                         ? (narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY)
                         : typeof (narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY) === 'object'
                         ? Object.values(narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY).join('\n\n')
                         : JSON.stringify(narrative.executiveSummary || narrative.EXECUTIVE_SUMMARY))
                         // Convert markdown to HTML if needed
                         .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                         .replace(/\*(.*?)\*/g, '<em>$1</em>')
                         .replace(/### (.*?)\n/g, '<h3 class="text-lg font-semibold text-slate-100 mt-4 mb-2">$1</h3>')
                         .replace(/## (.*?)\n/g, '<h2 class="text-xl font-bold text-slate-100 mt-6 mb-3">$1</h2>')
                         // Enhanced formatting for financial figures
                         .replace(/<strong>\$([0-9,]+)<\/strong>/g, '<strong class="text-green-400 font-bold">$$$1</strong>')
                         .replace(/<strong>([0-9,]+\.?[0-9]*%)<\/strong>/g, '<strong class="text-blue-400 font-bold">$1</strong>')
                         .replace(/<strong>([0-9,]+\.?[0-9]*)\s*(months?|mo)<\/strong>/g, '<strong class="text-orange-400 font-bold">$1 $2</strong>')
                         // Handle line breaks
                         .replace(/\n\n/g, '</p><p class="mb-4">')
                         .replace(/\n/g, '<br>')
                         // Wrap in paragraph if not already wrapped
                         .replace(/^(?!<[ph])/i, '<p class="mb-4">')
                         .replace(/(?<!>)$/i, '</p>')
                     }}
                />
              </CardContent>
            </Card>
          )}

          {/* Current State Analysis Section */}
          {(narrative?.currentStateAnalysis) && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2 text-xl">
                  <TrendingUp className="h-5 w-5 text-red-500" />
                  {interviewState.userIntent === 'case_study' ? 'The Challenge We Solved' : 'Current State Analysis'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-slate-100 text-base leading-relaxed prose prose-slate max-w-none prose-headings:text-slate-100 prose-strong:text-slate-100 prose-ul:text-slate-100 prose-li:text-slate-100"
                     dangerouslySetInnerHTML={{
                       __html: (typeof narrative.currentStateAnalysis === 'string' 
                         ? narrative.currentStateAnalysis
                         : JSON.stringify(narrative.currentStateAnalysis))
                         // Convert markdown to HTML
                         .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                         .replace(/\*(.*?)\*/g, '<em>$1</em>')
                         .replace(/### (.*?)\n/g, '<h3 class="text-lg font-semibold text-slate-100 mt-4 mb-2">$1</h3>')
                         .replace(/• /g, '<li>')
                         .replace(/(?:^|\n)([•*-] .*?)(?=\n|$)/gm, '<ul class="list-disc ml-4 text-slate-100">$1</ul>')
                         // Enhanced formatting for financial figures
                         .replace(/<strong>\$([0-9,]+)<\/strong>/g, '<strong class="text-green-400 font-bold">$$$1</strong>')
                         .replace(/<strong>([0-9,]+\.?[0-9]*%?)<\/strong>/g, '<strong class="text-blue-400 font-bold">$1</strong>')
                         .replace(/<strong>([^$]*?)<\/strong>/g, '<strong class="text-slate-100 font-semibold">$1</strong>')
                         // Handle line breaks and paragraphs
                         .replace(/\n\n/g, '</p><p class="mb-4">')
                         .replace(/\n/g, '<br>')
                         .replace(/^(?!<[puh])/i, '<p class="mb-4">')
                         .replace(/(?<!>)$/i, '</p>')
                     }}
                />
              </CardContent>
            </Card>
          )}

          {/* Proposed Solution Section */}
          {(narrative?.proposedSolution || narrative?.proposedSolutionText) && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2 text-xl">
                  <DollarSign className="h-5 w-5 text-blue-500" />
                  {interviewState.userIntent === 'case_study' ? 'How We Implemented the Solution' : 'Proposed Solution'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-slate-100 text-base leading-relaxed prose prose-slate max-w-none prose-headings:text-slate-100 prose-strong:text-slate-100 prose-ul:text-slate-100 prose-li:text-slate-100"
                     dangerouslySetInnerHTML={{
                       __html: (typeof (narrative.proposedSolutionText || narrative.proposedSolution) === 'string' 
                         ? (narrative.proposedSolutionText || narrative.proposedSolution)
                         : JSON.stringify(narrative.proposedSolutionText || narrative.proposedSolution))
                         // Convert markdown to HTML
                         .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                         .replace(/\*(.*?)\*/g, '<em>$1</em>')
                         .replace(/### (.*?)\n/g, '<h3 class="text-lg font-semibold text-slate-100 mt-4 mb-2">$1</h3>')
                         // Enhanced formatting
                         .replace(/<strong>\$([0-9,]+)<\/strong>/g, '<strong class="text-green-400 font-bold">$$$1</strong>')
                         .replace(/<strong>([0-9,]+\.?[0-9]*%?)<\/strong>/g, '<strong class="text-blue-400 font-bold">$1</strong>')
                         .replace(/<strong>([^$]*?)<\/strong>/g, '<strong class="text-slate-100 font-semibold">$1</strong>')
                         // Handle line breaks and paragraphs
                         .replace(/\n\n/g, '</p><p class="mb-4">')
                         .replace(/\n/g, '<br>')
                         .replace(/^(?!<[puh])/i, '<p class="mb-4">')
                         .replace(/(?<!>)$/i, '</p>')
                     }}
                />
              </CardContent>
            </Card>
          )}

          {/* Future State Section */}
          {(narrative?.futureState || narrative?.financialImpact) && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2 text-xl">
                  <Calendar className="h-5 w-5 text-green-500" />
                  {interviewState.userIntent === 'case_study' ? 'ROI & Benefits Delivered' : 'Future State & Strategic Impact'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-slate-100 text-base leading-relaxed prose prose-slate max-w-none prose-headings:text-slate-100 prose-strong:text-slate-100 prose-ul:text-slate-100 prose-li:text-slate-100"
                     dangerouslySetInnerHTML={{
                       __html: (typeof (narrative.futureState || narrative.financialImpact) === 'string' 
                         ? (narrative.futureState || narrative.financialImpact)
                         : JSON.stringify(narrative.futureState || narrative.financialImpact))
                         // Convert markdown to HTML
                         .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                         .replace(/\*(.*?)\*/g, '<em>$1</em>')
                         .replace(/### (.*?)\n/g, '<h3 class="text-lg font-semibold text-slate-100 mt-4 mb-2">$1</h3>')
                         .replace(/• /g, '<li>')
                         // Enhanced formatting for financial figures
                         .replace(/<strong>\$([0-9,]+)<\/strong>/g, '<strong class="text-green-400 font-bold text-lg">$$$1</strong>')
                         .replace(/<strong>([0-9,]+\.?[0-9]*%)<\/strong>/g, '<strong class="text-blue-400 font-bold text-lg">$1</strong>')
                         .replace(/<strong>([0-9,]+\.?[0-9]*)\s*(months?|mo)<\/strong>/g, '<strong class="text-orange-400 font-bold text-lg">$1 $2</strong>')
                         .replace(/<strong>([^$]*?)<\/strong>/g, '<strong class="text-slate-100 font-semibold">$1</strong>')
                         // Handle line breaks and paragraphs
                         .replace(/\n\n/g, '</p><p class="mb-4">')
                         .replace(/\n/g, '<br>')
                         .replace(/^(?!<[puh])/i, '<p class="mb-4">')
                         .replace(/(?<!>)$/i, '</p>')
                     }}
                />
              </CardContent>
            </Card>
          )}



          {/* Loading indicator for incomplete narrative */}
          {!isNarrativeComplete && narrative && (
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-600 text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Completing additional narrative sections...</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Detailed Financial Breakdown Section */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Detailed Financial Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Financial breakdown table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground">Current State</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Labor Cost:</span>
                    <span className="font-medium">{formatCurrency(calc.monthly_time_cost)}</span>
                  </div>
                  {calc.total_monthly_risk_cost && calc.total_monthly_risk_cost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Monthly Risk Cost:</span>
                      <span className="font-medium">{formatCurrency(calc.total_monthly_risk_cost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-muted-foreground font-medium">Total Monthly Burden:</span>
                    <span className="font-bold text-red-600">{formatCurrency(calc.total_monthly_manual_cost)}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground">Automated State</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">One-time Investment:</span>
                    <span className="font-medium">{formatCurrency(calc.one_time_investment_cost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Automation Cost:</span>
                    <span className="font-medium">{formatCurrency(calc.monthly_automation_cost)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-muted-foreground font-medium">Net Monthly Savings:</span>
                    <span className="font-bold text-green-600">{formatCurrency(calc.net_monthly_savings)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 bg-gray-900/50 rounded-xl border border-gray-800">
          <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
            <Button 
              variant="default" 
              size="default"
              className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-teal-600/25"
              onClick={handleExportToPDF}
            >
              <FileText size={18} className="mr-2" />
              Export to PDF
            </Button>

            <Button 
              variant="outline" 
              size="default"
              className="border-2 border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-blue-600/25"
              onClick={async () => {
                try {
                  // First save the business case for sharing
                  const shareResponse = await apiRequest('POST', `/api/interviews/${interviewState.id}/share`, {
                    narrative: narrative,
                    caseStudy: null // Add case study if available
                  });
                  
                  if (shareResponse.shareUrl) {
                    await navigator.clipboard.writeText(shareResponse.shareUrl);
                    toast({ title: "Shareable link copied to clipboard" });
                  } else {
                    throw new Error('Failed to generate share URL');
                  }
                } catch (error) {
                  console.error('Share error:', error);
                  toast({ title: "Error creating shareable link", variant: "destructive" });
                }
              }}
            >
              <Share size={18} className="mr-2" />
              Get Shareable Link
            </Button>
          </div>

          <Button 
            variant="ghost" 
            size="default"
            className="text-gray-400 hover:text-gray-200 hover:bg-gray-800 font-medium px-6 py-3 rounded-lg transition-all duration-200"
            onClick={() => {
              window.location.href = '/';
            }}
          >
            <RotateCcw size={18} className="mr-2" />
            Start Over
          </Button>
        </div>

        {isNarrativeComplete && (
          <div className="flex justify-center mt-4">
            <Button 
              variant="default" 
              size="default"
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium px-8 py-3 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-purple-600/25"
              onClick={handleConvertToCaseStudy}
              disabled={isGeneratingCaseStudy}
            >
              {isGeneratingCaseStudy ? (
                <>
                  <Loader2 size={18} className="mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileSpreadsheet size={18} className="mr-2" />
                  Win Card
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

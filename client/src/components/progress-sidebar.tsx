import { useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Save, FolderOutput, RotateCcw } from "lucide-react";
import ExportDialog from "./export-dialog";
import type { InterviewState, BusinessCaseNarrative } from "@/types/interview";
import { IMPACT_STEPS, getCompletedStepsCount, getOverallProgress, isStepComplete } from "@/lib/impact-framework";

interface ProgressSidebarProps {
  interviewState: InterviewState;
  onReset: () => void;
  narrative?: BusinessCaseNarrative | null;
}

export default function ProgressSidebar({ interviewState, onReset, narrative }: ProgressSidebarProps) {
  // Memoize calculations to prevent unnecessary re-computation and potential race conditions
  const completedSteps = useMemo(() => getCompletedStepsCount(interviewState.responses), [interviewState.responses]);
  const overallProgress = useMemo(() => getOverallProgress(interviewState.responses), [interviewState.responses]);
  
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

  const formatPercent = (value?: number) => {
    if (value === undefined || value === null) return "0%";
    return `${value.toFixed(1)}%`;
  };

  const formatMonths = (value?: number) => {
    if (value === undefined || value === null) return "0 months";
    return `${value.toFixed(1)} months`;
  };

  const getPhaseProgress = useCallback((phase: number) => {
    const phaseSteps = IMPACT_STEPS.filter(step => step.phase === phase);
    const completedPhaseSteps = phaseSteps.filter(step => 
      isStepComplete(step.id, interviewState.responses)
    ).length;
    return { completed: completedPhaseSteps, total: phaseSteps.length };
  }, [interviewState.responses]);

  const phase1Progress = useMemo(() => getPhaseProgress(1), [getPhaseProgress]);
  const phase2Progress = useMemo(() => getPhaseProgress(2), [getPhaseProgress]);
  const phase3Progress = useMemo(() => getPhaseProgress(3), [getPhaseProgress]);

  return (
    <div className="space-y-6">
      {/* Progress Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">Interview Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Phase Progress */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Phase 1: Quantify Problem</span>
              <Badge variant={phase1Progress.completed === phase1Progress.total ? "default" : "secondary"}>
                {phase1Progress.completed}/{phase1Progress.total}
              </Badge>
            </div>
            <Progress 
              value={(phase1Progress.completed / phase1Progress.total) * 100} 
              className="h-2"
            />
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className={phase2Progress.completed > 0 ? "text-muted-foreground" : "text-muted-foreground/50"}>
                Phase 2: Define Solution
              </span>
              <Badge variant={phase2Progress.completed === phase2Progress.total ? "default" : "secondary"}>
                {phase2Progress.completed}/{phase2Progress.total}
              </Badge>
            </div>
            <Progress 
              value={(phase2Progress.completed / phase2Progress.total) * 100} 
              className="h-2"
            />
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className={phase3Progress.completed > 0 ? "text-muted-foreground" : "text-muted-foreground/50"}>
                Phase 3: Realize IMPACT
              </span>
              <Badge variant={phase3Progress.completed === phase3Progress.total ? "default" : "secondary"}>
                {phase3Progress.completed}/{phase3Progress.total}
              </Badge>
            </div>
            <Progress 
              value={(phase3Progress.completed / phase3Progress.total) * 100} 
              className="h-2"
            />
          </div>

          {/* Overall Progress */}
          <div className="pt-4 border-t border-border">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-foreground">Overall Progress</span>
              <span className="font-medium text-primary">{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Current Calculations Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            Live Calculations
            {interviewState.calculations.net_monthly_savings && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-sm text-muted-foreground">Monthly Manual Cost</span>
            <span className="font-medium text-foreground">
              {formatCurrency(interviewState.calculations.total_monthly_manual_cost || interviewState.calculations.monthly_time_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-sm text-muted-foreground">Monthly Risk Cost</span>
            <span className="font-medium text-foreground">
              {formatCurrency(interviewState.calculations.total_monthly_risk_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-sm text-muted-foreground">Monthly Automation Cost</span>
            <span className="font-medium text-foreground">
              {formatCurrency(interviewState.calculations.monthly_automation_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-border">
            <span className="text-sm text-muted-foreground">Implementation Cost</span>
            <span className="font-medium text-foreground">
              {formatCurrency(interviewState.calculations.one_time_investment_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-3 bg-primary/10 rounded-lg px-3 border border-primary/20">
            <span className="text-sm font-medium text-foreground">Net Monthly Savings</span>
            <span className="font-bold text-primary">
              {formatCurrency(interviewState.calculations.net_monthly_savings)}
            </span>
          </div>
          
          {interviewState.calculations.first_year_roi_percent && (
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-muted-foreground">ROI</span>
              <span className="font-medium text-green-600">
                {formatPercent(interviewState.calculations.first_year_roi_percent)}
              </span>
            </div>
          )}
          
          {interviewState.calculations.payback_period_months && (
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-muted-foreground">Payback Period</span>
              <span className="font-medium text-foreground">
                {formatMonths(interviewState.calculations.payback_period_months)}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Framework Steps Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">IMPACT Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {IMPACT_STEPS.map((step) => {
            const completed = isStepComplete(step.id, interviewState.responses);
            const current = step.id === interviewState.currentStep;
            
            return (
              <div key={step.id} className="flex items-center space-x-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  completed 
                    ? 'bg-green-500 text-white' 
                    : current 
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {step.id}
                </div>
                <span className={`${
                  completed 
                    ? 'text-green-400' 
                    : current 
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground/70'
                }`}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ExportDialog 
            interviewState={interviewState} 
            narrative={narrative}
          />
          
          <Button 
            variant="outline" 
            className="w-full justify-start" 
            disabled
          >
            <Save className="w-4 h-4 mr-3" />
            Save Progress
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-start text-primary hover:text-primary/80"
            onClick={onReset}
          >
            <RotateCcw className="w-4 h-4 mr-3" />
            Start Over
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

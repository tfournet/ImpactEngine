import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Save, FolderOutput, RotateCcw } from "lucide-react";
import type { InterviewState } from "@/types/interview";
import { IMPACT_STEPS, getCompletedStepsCount, getOverallProgress, isStepComplete } from "@/lib/impact-framework";

interface ProgressSidebarProps {
  interviewState: InterviewState;
  onReset: () => void;
}

export default function ProgressSidebar({ interviewState, onReset }: ProgressSidebarProps) {
  const completedSteps = getCompletedStepsCount(interviewState.responses);
  const overallProgress = getOverallProgress(interviewState.responses);
  
  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) return "$0";
    return `$${value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  };

  const getPhaseProgress = (phase: number) => {
    const phaseSteps = IMPACT_STEPS.filter(step => step.phase === phase);
    const completedPhaseSteps = phaseSteps.filter(step => 
      isStepComplete(step.id, interviewState.responses)
    ).length;
    return { completed: completedPhaseSteps, total: phaseSteps.length };
  };

  const phase1Progress = getPhaseProgress(1);
  const phase2Progress = getPhaseProgress(2);

  return (
    <div className="space-y-6">
      {/* Progress Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-slate-900">Interview Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Phase Progress */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">Phase 1: Quantify Problem</span>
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
              <span className={phase2Progress.completed > 0 ? "text-slate-600" : "text-slate-400"}>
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
              <span className={interviewState.isComplete ? "text-slate-600" : "text-slate-400"}>
                Phase 3: Realize IMPACT
              </span>
              <Badge variant={interviewState.isComplete ? "default" : "secondary"}>
                {interviewState.isComplete ? '2/2' : '0/2'}
              </Badge>
            </div>
            <Progress 
              value={interviewState.isComplete ? 100 : 0} 
              className="h-2"
            />
          </div>

          {/* Overall Progress */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-slate-900">Overall Progress</span>
              <span className="font-medium text-blue-600">{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Current Calculations Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-slate-900">Live Calculations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-sm text-slate-600">Monthly Manual Cost</span>
            <span className="font-medium text-slate-900">
              {formatCurrency(interviewState.calculations.total_monthly_manual_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-sm text-slate-600">Monthly Risk Cost</span>
            <span className="font-medium text-slate-900">
              {formatCurrency(interviewState.calculations.total_monthly_risk_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="text-sm text-slate-600">Implementation Cost</span>
            <span className="font-medium text-slate-900">
              {formatCurrency(interviewState.calculations.one_time_investment_cost)}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg px-3">
            <span className="text-sm font-medium text-slate-900">Net Monthly Savings</span>
            <span className="font-bold text-green-600">
              {formatCurrency(interviewState.calculations.net_monthly_savings)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Framework Steps Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-slate-900">IMPACT Steps</CardTitle>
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
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-300 text-slate-600'
                }`}>
                  {step.id}
                </div>
                <span className={`${
                  completed 
                    ? 'text-green-700' 
                    : current 
                      ? 'text-blue-700 font-medium'
                      : 'text-slate-400'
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
          <CardTitle className="text-slate-900">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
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
            className="w-full justify-start" 
            disabled
          >
            <FolderOutput className="w-4 h-4 mr-3" />
            Export Report
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-start text-blue-600 hover:text-blue-700"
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

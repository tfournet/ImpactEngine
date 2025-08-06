export type UserIntent = 'proposal' | 'case_study';

export interface InterviewState {
  id?: string;
  userIntent: UserIntent | null;
  currentPhase: number;
  currentStep: string;
  responses: Record<string, string>;
  calculations: Calculations;
  processName?: string;
  isComplete: boolean;
  narrative?: string;
}

export interface Calculations {
  // Phase 1: Quantify the Problem
  manual_time_per_task?: number;
  task_frequency_per_month?: number;
  primary_employee_hourly_rate?: number;
  additional_people_cost?: number;
  monthly_time_cost?: number;
  
  error_rate_percent?: number;
  rework_time_per_error?: number;
  direct_financial_loss_per_month?: number;
  monthly_rework_cost?: number;
  total_monthly_risk_cost?: number;
  
  // Phase 2: Define the Solution
  dev_time_hours?: number;
  dev_hourly_rate?: number;
  one_time_tooling_costs?: number;
  one_time_investment_cost?: number;
  
  monthly_maintenance_hours?: number;
  monthly_platform_subscription?: number;
  monthly_automation_cost?: number;
  
  // Phase 3: Realize the IMPACT
  total_monthly_manual_cost?: number;
  net_monthly_savings?: number;
  annual_savings?: number;
  payback_period_months?: number;
  first_year_roi_percent?: number;
  roi_percentage?: number;
}

export interface ChatMessage {
  id: string;
  type: 'bot' | 'user' | 'system';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface IMPACTStep {
  id: string;
  phase: number;
  step: string;
  title: string;
  description: string;
  questions: Question[];
  completed: boolean;
}

export interface Question {
  id: string;
  text: string;
  example?: string;
  field: string;
  type: 'number' | 'text';
  validation?: {
    required?: boolean;
    min?: number;
    max?: number;
  };
}

export interface BusinessCaseNarrative {
  title?: string;
  executiveSummary?: string;
  
  // For proposals
  currentState?: {
    title: string;
    process: string;
    costs: string;
    risks: string;
    totalCost: string;
  };
  proposedSolution?: {
    title: string;
    approach: string;
    investment: string;
    ongoing: string;
  };
  impactAnalysis?: {
    title: string;
    savings: string;
    roi: string;
    benefits: string;
  };
  recommendation?: string;
  
  // For case studies
  challenge?: {
    title: string;
    situation: string;
    problems: string;
    impact: string;
  };
  solution?: {
    title: string;
    deployment: string;
    operation: string;
  };
  results?: {
    title: string;
    savings: string;
    roi: string;
    benefits: string;
  };
  lessons?: string;
  
  // Legacy simple format (for backwards compatibility)
  problem?: string;
  solution_simple?: string;
  impact_simple?: string;
  
  // Modern AI-generated narrative sections
  currentStateAnalysis?: string;
  proposedSolutionText?: string;
  financialImpact?: string;
  futureState?: string; // New future state section
}

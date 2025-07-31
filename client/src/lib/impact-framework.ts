import type { Question, IMPACTStep } from "@/types/interview";

export const IMPACT_STEPS: IMPACTStep[] = [
  {
    id: "I",
    phase: 1,
    step: "I",
    title: "Identify Manual Costs",
    description: "Quantify the time and labor costs of the current manual process",
    completed: false,
    questions: [
      {
        id: "manual_time_per_task",
        text: "How many minutes does it take a person to complete this process correctly one time?",
        example: "For example, for user onboarding, this might be 45 minutes.",
        field: "manual_time_per_task",
        type: "number",
        validation: { required: true, min: 1 }
      },
      {
        id: "task_frequency_per_month",
        text: "How many times is this task performed every month?",
        example: "For example, if you onboard 8 new users a month, this would be 8.",
        field: "task_frequency_per_month",
        type: "number",
        validation: { required: true, min: 1 }
      },
      {
        id: "employee_hourly_rate",
        text: "What is the employee's fully-loaded hourly rate?",
        example: "A good estimate for a senior tech or service manager might be $60.",
        field: "employee_hourly_rate",
        type: "number",
        validation: { required: true, min: 10 }
      }
    ]
  },
  {
    id: "M",
    phase: 1,
    step: "M",
    title: "Measure Manual Risk",
    description: "Calculate the cost of errors and rework in manual processes",
    completed: false,
    questions: [
      {
        id: "error_rate_percent",
        text: "What percentage of the time does this manual process result in a mistake?",
        example: "For example, if 1 in 20 onboardings has an error, the rate is 5%.",
        field: "error_rate_percent",
        type: "number",
        validation: { required: true, min: 0, max: 100 }
      },
      {
        id: "rework_time_per_error",
        text: "When a mistake happens, how many minutes does it take to fix it?",
        example: "For example, fixing a wrong permission group might take 30 minutes.",
        field: "rework_time_per_error",
        type: "number",
        validation: { required: true, min: 1 }
      },
      {
        id: "direct_financial_loss_per_month",
        text: "What is the average monthly financial loss from these errors?",
        example: "For example, for license reconciliation, this could be '$175 in unbilled licenses'; for client offboarding, it could be '$250 in uncaptured final billable items'.",
        field: "direct_financial_loss_per_month",
        type: "number",
        validation: { min: 0 }
      }
    ]
  },
  {
    id: "P",
    phase: 2,
    step: "P",
    title: "Project the Investment",
    description: "Estimate the cost to build and implement the automation",
    completed: false,
    questions: [
      {
        id: "dev_time_hours",
        text: "How many hours will it take (or did it take) to design, build, and test this automation?",
        example: "A moderately complex workflow might take 20 hours.",
        field: "dev_time_hours",
        type: "number",
        validation: { required: true, min: 1 }
      },
      {
        id: "dev_hourly_rate",
        text: "What is the developer's fully-loaded hourly rate?",
        example: "A senior tech or automation specialist might be billed at $75.",
        field: "dev_hourly_rate",
        type: "number",
        validation: { required: true, min: 25 }
      },
      {
        id: "one_time_tooling_costs",
        text: "Are there any one-time software, setup, or API access fees?",
        example: "If not, enter 0.",
        field: "one_time_tooling_costs",
        type: "number",
        validation: { min: 0 }
      }
    ]
  },
  {
    id: "A",
    phase: 2,
    step: "A",
    title: "Account for Ongoing Costs",
    description: "Calculate the monthly operational costs of the automation",
    completed: false,
    questions: [
      {
        id: "monthly_maintenance_hours",
        text: "How many hours per month will be (or are) needed for monitoring and maintenance?",
        example: "A stable workflow might only need 1 hour per month.",
        field: "monthly_maintenance_hours",
        type: "number",
        validation: { required: true, min: 0 }
      },
      {
        id: "monthly_platform_subscription",
        text: "What is the monthly cost of the automation platform subscription?",
        example: "Enter 0 if it's already included in your stack.",
        field: "monthly_platform_subscription",
        type: "number",
        validation: { min: 0 }
      }
    ]
  }
];

export const getNextStep = (currentStep: string): IMPACTStep | null => {
  const currentIndex = IMPACT_STEPS.findIndex(step => step.id === currentStep);
  if (currentIndex === -1 || currentIndex >= IMPACT_STEPS.length - 1) {
    return null;
  }
  return IMPACT_STEPS[currentIndex + 1];
};

export const getStepByID = (stepId: string): IMPACTStep | null => {
  return IMPACT_STEPS.find(step => step.id === stepId) || null;
};

export const getCompletedStepsCount = (responses: Record<string, string>): number => {
  let completed = 0;
  for (const step of IMPACT_STEPS) {
    const stepCompleted = step.questions.every(q => 
      responses[q.field] && responses[q.field].trim() !== ''
    );
    if (stepCompleted) completed++;
  }
  return completed;
};

export const getOverallProgress = (responses: Record<string, string>): number => {
  return (getCompletedStepsCount(responses) / IMPACT_STEPS.length) * 100;
};

export const isStepComplete = (stepId: string, responses: Record<string, string>): boolean => {
  const step = getStepByID(stepId);
  if (!step) return false;
  
  return step.questions.every(q => 
    responses[q.field] && responses[q.field].trim() !== ''
  );
};

export const shouldShowFollowUp = (question: Question, answer: string): boolean => {
  // Logic to determine if we should ask follow-up questions
  // For example, if they mention "team" or "multiple people" or high numbers
  const complexityKeywords = ['team', 'multiple', 'several', 'various', 'different'];
  const hasComplexityKeyword = complexityKeywords.some(keyword => 
    answer.toLowerCase().includes(keyword)
  );
  
  // If it's a time question and they give a very high number, ask for breakdown
  if (question.field.includes('time') && parseFloat(answer) > 120) {
    return true;
  }
  
  // If it's a frequency question and they give a very high number
  if (question.field.includes('frequency') && parseFloat(answer) > 50) {
    return true;
  }
  
  return hasComplexityKeyword;
};

export const generateFollowUpQuestion = (question: Question, answer: string): string => {
  if (question.field.includes('time') && parseFloat(answer) > 120) {
    return `That's quite a complex process! Can you break down what takes the most time? For example, is it data entry, communication, or waiting for approvals?`;
  }
  
  if (question.field.includes('frequency') && parseFloat(answer) > 50) {
    return `That's a high volume process! Are these all similar tasks, or do they vary significantly in complexity?`;
  }
  
  if (answer.toLowerCase().includes('team') || answer.toLowerCase().includes('multiple')) {
    return `You mentioned multiple people are involved. Can you tell me about the different roles and roughly how much time each person spends on this?`;
  }
  
  return `That's helpful context. Can you tell me more about any variations or special cases in this process?`;
};

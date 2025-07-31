import type { Question, IMPACTStep } from "@/types/interview";

export const IMPACT_STEPS: IMPACTStep[] = [
  {
    id: "I",
    phase: 1,
    step: "I",
    title: "Identify the Process",
    description: "Understand the manual process and quantify its time and labor costs",
    completed: false,
    questions: [
      {
        id: "process_description",
        text: "What specific manual process are you looking to automate?",
        example: "For example: 'User onboarding for new employees' or 'Monthly license reconciliation' or 'Client offboarding process'.",
        field: "process_description",
        type: "text",
        validation: { required: true }
      },
      {
        id: "process_steps",
        text: "Can you walk me through the main steps of this process?",
        example: "For example: '1. Receive new hire form, 2. Create AD account, 3. Assign to groups, 4. Set up email, 5. Configure software access, 6. Send welcome email'.",
        field: "process_steps",
        type: "text",
        validation: { required: true }
      },
      {
        id: "manual_time_per_task",
        text: "How many minutes does it take a person to complete this entire process correctly one time?",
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
        id: "primary_employee_hourly_rate",
        text: "What is the primary employee's fully-loaded hourly rate who handles this process?",
        example: "A good estimate for a senior tech or service manager might be $60.",
        field: "primary_employee_hourly_rate",
        type: "number",
        validation: { required: true, min: 10 }
      },
      {
        id: "other_people_involved",
        text: "Are there other people who also spend time on parts of this process that we should include in our calculations?",
        example: "For example: 'The account manager reviews each setup', 'A security admin has to approve permissions', 'The client success team does a follow-up call'.",
        field: "other_people_involved",
        type: "text",
        validation: { required: true }
      },
      {
        id: "additional_people_time_per_task",
        text: "How many total minutes do these other people spend on this process per task?",
        example: "For example, if an account manager spends 10 minutes reviewing and a security admin spends 5 minutes approving, that would be 15 minutes total.",
        field: "additional_people_time_per_task",
        type: "number",
        validation: { required: true, min: 0 }
      },
      {
        id: "additional_people_average_hourly_rate",
        text: "What is the average fully-loaded hourly rate for these additional people?",
        example: "If you have a mix of roles, estimate an average. For example, if you have senior staff at $70/hour and junior staff at $40/hour, you might estimate $55/hour.",
        field: "additional_people_average_hourly_rate",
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
    description: "Explore the types of errors that occur and their impact",
    completed: false,
    questions: [
      {
        id: "common_errors",
        text: "What kinds of mistakes or errors typically happen when this process is done manually?",
        example: "For example: 'Wrong permissions assigned', 'Typos in email addresses', 'Forgetting to add to security groups', 'Missing steps in checklist'.",
        field: "common_errors",
        type: "text",
        validation: { required: true }
      },
      {
        id: "error_discovery",
        text: "How do you usually find out when these errors have occurred?",
        example: "For example: 'User calls saying they can't access something', 'Monthly audit reveals discrepancies', 'Client complains about billing issues'.",
        field: "error_discovery",
        type: "text",
        validation: { required: true }
      },
      {
        id: "error_frequency",
        text: "Thinking about the last few months, how often do these types of errors happen?",
        example: "For example: 'About 1 in every 10 times', 'Maybe 20% of the time', 'Rarely, but when they do it's a big problem'.",
        field: "error_frequency",
        type: "text",
        validation: { required: true }
      },
      {
        id: "fixing_errors",
        text: "When an error is discovered, what does it typically take to fix it?",
        example: "For example: 'Quick 5-minute fix', 'Usually takes an hour to research and correct', 'Sometimes requires calling the client and explaining'.",
        field: "fixing_errors",
        type: "text",
        validation: { required: true }
      },
      {
        id: "error_impact",
        text: "Beyond the time to fix errors, what other impacts do these mistakes have?",
        example: "For example: 'Upset clients', 'Lost billable time', 'Security concerns', 'Team has to work overtime', 'Lost revenue opportunities'.",
        field: "error_impact",
        type: "text",
        validation: { required: true }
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
        id: "automation_approach",
        text: "How will (or does) this automation work? What triggers it and how do people interact with it?",
        example: "For example: 'Form submission triggers workflow', 'Scheduled to run daily', 'API calls from other systems', 'Customer fills out self-service form'.",
        field: "automation_approach",
        type: "text",
        validation: { required: true }
      },
      {
        id: "customer_interaction",
        text: "If customers or end-users are involved, how does the automation reduce their effort or friction?",
        example: "For example: 'Self-service portal eliminates phone calls', 'Automatic notifications keep them informed', 'Single form replaces multiple emails'.",
        field: "customer_interaction",
        type: "text",
        validation: { required: false }
      },
      {
        id: "one_time_tooling_costs",
        text: "Are there any one-time software, setup, or API access fees needed for this automation?",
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
        id: "ongoing_services_needed",
        text: "What ongoing services, subscriptions, or resources does this automation require to operate?",
        example: "For example: 'Platform subscription', 'API usage fees', 'Cloud storage', 'Third-party integrations', 'SMS/email credits'.",
        field: "ongoing_services_needed",
        type: "text",
        validation: { required: true }
      },

      {
        id: "total_monthly_automation_costs",
        text: "What is the total estimated monthly cost for all ongoing automation services and resources?",
        example: "Include platform subscription, API usage fees, cloud storage, and any other recurring costs. For example: $150 for platform + $50 for API calls = $200 total.",
        field: "total_monthly_automation_costs",
        type: "number",
        validation: { required: true, min: 0 }
      }
    ]
  },
  {
    id: "C",
    phase: 3,
    step: "C",
    title: "Calculate Net Savings",
    description: "Determine the total savings from automation",
    completed: false,
    questions: [
      {
        id: "savings_confirmation",
        text: "Based on our calculations, does this savings estimate align with your expectations?",
        example: "We've calculated your net monthly savings and ROI. Does this seem realistic based on your experience?",
        field: "savings_confirmation",
        type: "text",
        validation: { required: true }
      }
    ]
  },
  {
    id: "T",
    phase: 3,
    step: "T",
    title: "Tell the Story",
    description: "Generate your compelling business case narrative",
    completed: false,
    questions: [
      {
        id: "business_case_context",
        text: "Is there any additional context or stakeholder concerns we should address in the business case?",
        example: "For example: 'Management is concerned about complexity' or 'We need to emphasize security benefits' or 'This ties into our digital transformation initiative'.",
        field: "business_case_context",
        type: "text",
        validation: { required: false }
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

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AIService {
  static convertFrequencyToMonthly(frequencyText: string): { value: number; explanation: string } {
    const text = frequencyText.toLowerCase().trim();
    
    // Extract numbers from the text
    const numberMatch = text.match(/(\d+(?:\.\d+)?)/);
    if (!numberMatch) {
      return { value: 0, explanation: "Could not extract frequency number" };
    }
    
    const baseNumber = parseFloat(numberMatch[1]);
    
    // Check for daily frequency indicators
    if (text.includes('day') || text.includes('daily') || text.includes('/day') || text.includes('per day')) {
      // Average working days per month: ~22 (52 weeks * 5 days / 12 months)
      const monthlyValue = baseNumber * 22;
      return { 
        value: monthlyValue, 
        explanation: `${baseNumber} times per day × 22 working days = ${monthlyValue} times per month` 
      };
    }
    
    // Check for weekly frequency indicators
    if (text.includes('week') || text.includes('weekly') || text.includes('/week') || text.includes('per week')) {
      // Average weeks per month: ~4.33 (52 weeks / 12 months)
      const monthlyValue = baseNumber * 4.33;
      return { 
        value: Math.round(monthlyValue), 
        explanation: `${baseNumber} times per week × 4.33 weeks = ${Math.round(monthlyValue)} times per month` 
      };
    }
    
    // Check for monthly frequency indicators (or assume monthly if no time period specified)
    if (text.includes('month') || text.includes('monthly') || text.includes('/month') || text.includes('per month') || 
        (!text.includes('day') && !text.includes('week') && !text.includes('year'))) {
      return { 
        value: baseNumber, 
        explanation: `${baseNumber} times per month` 
      };
    }
    
    // Check for yearly frequency indicators
    if (text.includes('year') || text.includes('yearly') || text.includes('/year') || text.includes('per year')) {
      const monthlyValue = baseNumber / 12;
      return { 
        value: Math.round(monthlyValue * 100) / 100, 
        explanation: `${baseNumber} times per year ÷ 12 months = ${Math.round(monthlyValue * 100) / 100} times per month` 
      };
    }
    
    // Default to treating as monthly if unclear
    return { 
      value: baseNumber, 
      explanation: `${baseNumber} times per month (assumed monthly frequency)` 
    };
  }

  // Function to analyze if user response makes sense for the question
  static analyzeResponseClarity(question: string, response: string, expectedDataType?: string): {
    isValid: boolean;
    reason?: string;
    reaskQuestion?: string;
  } {
    const cleanResponse = response.toLowerCase().trim();
    
    // Accept any response that contains basic information - avoid being too strict
    if (cleanResponse.length < 3) {
      return {
        isValid: false,
        reason: 'Response too short',
        reaskQuestion: this.generateClarificationQuestion(question, 'short')
      };
    }
    
    // Don't be overly strict about vague responses - accept contextual answers
    return { isValid: true };
    
    // Check for time-related questions
    if (question.toLowerCase().includes('time') || question.toLowerCase().includes('hour') || question.toLowerCase().includes('minute')) {
      if (expectedDataType === 'time_hours' && !cleanResponse.match(/\d+/) && !cleanResponse.includes('hour') && !cleanResponse.includes('minute')) {
        return {
          isValid: false,
          reason: 'Time estimate expected but no time units provided',
          reaskQuestion: this.generateClarificationQuestion(question, 'time')
        };
      }
    }
    
    // Check for frequency questions
    if (question.toLowerCase().includes('frequency') || question.toLowerCase().includes('often') || question.toLowerCase().includes('many times')) {
      if (!cleanResponse.match(/\d+/) && !cleanResponse.includes('day') && !cleanResponse.includes('week') && !cleanResponse.includes('month') && cleanResponse.length < 15) {
        return {
          isValid: false,
          reason: 'Frequency estimate expected but no specific frequency provided',
          reaskQuestion: this.generateClarificationQuestion(question, 'frequency')
        };
      }
    }
    
    // Check for cost/rate questions
    if (question.toLowerCase().includes('cost') || question.toLowerCase().includes('rate') || question.toLowerCase().includes('salary') || question.toLowerCase().includes('dollar')) {
      if (!cleanResponse.match(/\d+/) && !cleanResponse.includes('$') && !cleanResponse.includes('dollar') && cleanResponse.length < 15) {
        return {
          isValid: false,
          reason: 'Cost or rate estimate expected but no monetary value provided',
          reaskQuestion: this.generateClarificationQuestion(question, 'cost')
        };
      }
    }
    
    // Check for very short, non-descriptive answers to process questions
    if (question.toLowerCase().includes('process') || question.toLowerCase().includes('describe') || question.toLowerCase().includes('what')) {
      if (cleanResponse.length < 8 && !cleanResponse.match(/\d+/)) {
        return {
          isValid: false,
          reason: 'Description is too brief to be helpful',
          reaskQuestion: this.generateClarificationQuestion(question, 'description')
        };
      }
    }
    
    return { isValid: true };
  }

  static generateClarificationQuestion(originalQuestion: string, type: string): string {
    const alternatives = {
      vague: [
        "Let me ask this a different way - could you give me a specific estimate?",
        "I need a more concrete answer to calculate accurately. Can you provide your best guess?",
        "Even a rough estimate would be helpful. What would you say?"
      ],
      time: [
        "I need to know the time this takes. For example, would you say 30 minutes, 2 hours, or something else?",
        "Let's get specific about timing. How long would you estimate this process takes?",
        "Time is crucial for our calculations. Could you estimate in hours or minutes?"
      ],
      frequency: [
        "I need to understand how often this happens. Is it daily, weekly, monthly, or something else?",
        "Let's be specific about frequency. How many times does this occur in a typical week or month?",
        "For accurate calculations, I need the frequency. Would you say it's once a day, several times a week, or how often?"
      ],
      cost: [
        "I need a monetary value for our ROI calculations. What's your best estimate in dollars?",
        "Let's talk money - what would you estimate this costs per hour or per year?",
        "Financial impact is key. Could you provide a dollar amount, even if it's a rough estimate?"
      ],
      description: [
        "Could you tell me more about this? I need more detail to understand the full picture.",
        "Let me get a better understanding. Can you walk me through this in more detail?",
        "I'd like to learn more about this process. Could you describe what actually happens?"
      ]
    };

    const options = alternatives[type as keyof typeof alternatives] || alternatives.vague;
    return options[Math.floor(Math.random() * options.length)];
  }

  static async generateResponse(context: {
    currentStep: string;
    currentQuestion: string;
    userResponse: string;
    processDescription?: string;
    allResponses: Record<string, string>;
    calculations?: any;
    expectedDataType?: string;
  }): Promise<{
    response: string;
    shouldShowCalculations: boolean;
    needsClarification: boolean;
    reaskQuestion?: string;
    shouldAdvance: boolean;
    clarificationQuestion?: string;
  }> {
    // First, analyze response clarity
    const clarityAnalysis = this.analyzeResponseClarity(context.currentQuestion, context.userResponse, context.expectedDataType);
    
    if (!clarityAnalysis.isValid) {
      return {
        response: clarityAnalysis.reaskQuestion || "Could you clarify that response?",
        shouldShowCalculations: false,
        needsClarification: true,
        shouldAdvance: false,
        reaskQuestion: clarityAnalysis.reaskQuestion,
        clarificationQuestion: clarityAnalysis.reaskQuestion
      };
    }

    // Check if user response matches expected data type
    const inputValidation = this.validateInput(context.userResponse, context.expectedDataType);
    
    if (!inputValidation.isValid) {
      return {
        response: inputValidation.clarificationMessage || "Could you clarify that response?",
        shouldShowCalculations: false,
        needsClarification: true,
        shouldAdvance: false,
        clarificationQuestion: inputValidation.clarificationMessage
      };
    }

    const prompt = `You are Roy, a business case consultant. You MUST follow these rules exactly:

RULE 1: Provide ONLY a brief 1-2 word acknowledgment. Examples: "Got it." or "Understood." or "Perfect."
RULE 2: Do NOT ask any questions at all. 
RULE 3: Do NOT provide follow-up questions or clarifications.
RULE 4: The system automatically handles moving to the next question.

User's response: "${context.userResponse}"

Respond with ONLY a brief acknowledgment. Nothing else.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150,
        temperature: 0.3,
      });

      const aiResponse = completion.choices[0]?.message?.content || "Got it.";
      
      return {
        response: aiResponse,
        shouldShowCalculations: context.calculations && Object.keys(context.calculations).length > 0,
        needsClarification: false,
        shouldAdvance: true
      };
    } catch (error) {
      console.error('AI Service error:', error);
      return {
        response: "Got it.",
        shouldShowCalculations: false,
        needsClarification: false,
        shouldAdvance: true
      };
    }
  }

  static validateInput(userResponse: string, expectedDataType?: string): {
    isValid: boolean;
    clarificationMessage?: string;
  } {
    if (!expectedDataType) return { isValid: true };

    const response = userResponse.toLowerCase().trim();

    switch (expectedDataType) {
      case 'percentage':
        // For error frequency questions, accept all natural language expressions
        // The calculation engine already handles conversions properly
        return { isValid: true };

      case 'time_hours':
        // Look for time indicators
        if (response.includes('hour') || response.includes('hr') || response.includes('minute') || /^\d+(\.\d+)?$/.test(response)) {
          return { isValid: true };
        }
        if (response.includes('%')) {
          return {
            isValid: false,
            clarificationMessage: "I need this as time. For example, '2 hours' or '30 minutes' per task."
          };
        }
        break;

      case 'number':
        if (/^\d+(\.\d+)?$/.test(response) || response.includes('$')) {
          return { isValid: true };
        }
        break;

      case 'frequency':
        if (/^\d+/.test(response) || response.includes('time') || response.includes('day') || response.includes('week') || response.includes('month')) {
          return { isValid: true };
        }
        break;
    }

    return { isValid: true }; // Default to valid if we can't determine
  }

  static async rewriteBusinessNarrative(data: {
    userIntent: string;
    responses: any;
    calculations: any;
  }): Promise<{
    executiveSummary: string;
    currentStateAnalysis: string;
    proposedSolution: string;
    financialImpact: string;
    recommendations: string;
  }> {
    const prompt = `You are writing a strategic business proposal. Follow the three-act structure exactly as specified.

CONTEXT:
- Process: ${data.responses?.processDescription || 'process automation'}
- Type: ${data.responses?.automationType === 'internal' ? 'Internal automation' : 'Client automation'}
- Manual time: ${data.calculations?.manual_time_per_task || 0} minutes per task
- Frequency: ${data.calculations?.task_frequency_per_month || 0} times monthly
- Labor cost: $${data.calculations?.monthly_time_cost || 0}/month
- Risk cost: $${data.calculations?.total_monthly_risk_cost || 0}/month
- Total burden: $${data.calculations?.total_monthly_manual_cost || 0}/month
- Investment: $${data.calculations?.one_time_investment_cost || 0}
- Ongoing cost: $${data.calculations?.monthly_automation_cost || 0}/month
- Annual savings: $${data.calculations?.annual_savings || 0}
- Payback: ${(data.calculations?.payback_period_months || 0).toFixed(1)} months
- ROI: ${data.calculations?.first_year_roi_percent || 0}%

Create exactly these 5 sections. Use the exact opening sentences provided. Return valid JSON with no extra characters or explanations.

EXECUTIVE SUMMARY - Start with this exact text:
"I'm writing to propose a solution to a challenge that directly impacts your ${data.responses?.automationType === 'internal' ? 'team\'s operational efficiency' : 'business operations'}: the manual process of ${data.responses?.processDescription || 'process automation'}.

Right now, your team spends ${data.calculations?.manual_time_per_task || 0} minutes on this task, occurring ${data.calculations?.task_frequency_per_month || 0} times monthly. This costs you nearly $${data.calculations?.monthly_time_cost || 0} a month in direct labor, but the real cost is the ${data.responses?.commonErrors ? 'errors and rework' : 'friction and inefficiency'} it creates. We estimate ${data.responses?.errorFrequency ? 'error correction and rework' : 'process inefficiencies'} costs you another $${data.calculations?.total_monthly_risk_cost || 0} a month in ${data.responses?.errorImpact || 'lost productivity'}.

All told, you have a problem worth over $${data.calculations?.total_monthly_manual_cost || 0} every single month."

Then add one paragraph about building automation culture and strategic capability.

2. **BUSINESS CASE ANALYSIS**
   Detail the I-Identify and M-Measure components:
   - **Current process analysis** showing specific time spent (${data.calculations?.manual_time_per_task} minutes per task, ${data.calculations?.task_frequency_per_month} times monthly)
   - **Role involvement** and current inefficiencies (${data.responses?.primaryPersonRole})
   - **Error patterns** and frequency (${data.responses?.errorFrequency}, ${data.responses?.commonErrors})
   - **Implementation approach** (${data.responses?.implementationTime} hours at **$${data.responses?.implementationRate}**/hour)

PROPOSED SOLUTION - Start with this exact text:
"We can make this entire process ${data.responses?.processDescription?.includes('instant') ? 'instant and flawless' : 'automated and reliable'}. For a one-time project fee of $${data.calculations?.one_time_investment_cost || 0}, we will build ${data.responses?.automationType === 'internal' ? 'an internal automation system' : 'a comprehensive automation solution'} for you. When activated, the automation will ${data.responses?.processSteps ? 'handle the complete workflow' : 'eliminate manual steps'}, every single time. We'll manage this for you for a simple $${data.calculations?.monthly_automation_cost || 0} per month."

Then add 1-2 paragraphs about automation capabilities and implementation.

4. **EXECUTIVE RECOMMENDATIONS**
   - Lead with business justification and automation culture benefits
   - Reference how the **IMPACT methodology validates** this as a **strategic investment with measurable returns**
   - Recommend **immediate implementation** to begin building automation maturity
   - Emphasize strategic value beyond just cost savings

FINANCIAL IMPACT - Start with this exact text:
"The financial case is clear: this automation will save you nearly $${data.calculations?.annual_savings || 0} next year alone and pay for itself in just ${(data.calculations?.payback_period_months || 0).toFixed(1)} months, delivering a first-year ROI of over ${data.calculations?.first_year_roi_percent || 0}%.

But this is really about ${data.responses?.automationType === 'internal' ? 'team empowerment and strategic focus' : 'operational excellence and competitive advantage'}. This is about removing ${data.responses?.commonErrors ? 'error-prone manual processes' : 'administrative friction'} so your team can ${data.responses?.primaryPersonRole ? 'focus on high-value strategic work' : 'concentrate on what matters most'}."

Then provide financial breakdown:
- Manual process costs: $${data.calculations?.monthly_time_cost || 0}/month in labor
- Risk assessment: $${data.calculations?.total_monthly_risk_cost || 0}/month in error expenses
- Total current burden: $${data.calculations?.total_monthly_manual_cost || 0}/month
- Monthly savings: $${data.calculations?.net_monthly_savings || 0} net benefit
- Annual impact: $${data.calculations?.annual_savings || 0} in cost reduction

CRITICAL: Start each section with the EXACT opening text. Return valid JSON only.
- Apply Rewst voice guidelines: focus on automation culture, community-driven differentiation, and practical problem-solving
- Emphasize how this automation builds automation maturity and solves real business problems
- Use MSP-appropriate language that bridges technical automation with clear business outcomes
- Show how this supports Rewst's mission to enable MSP differentiation through automation

Return as JSON with the five sections as properties: executiveSummary, currentStateAnalysis, proposedSolution, financialImpact, recommendations.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a strategic business consultant. Follow the exact templates provided. Return only valid JSON with the 5 required sections. Use the exact opening phrases specified."
          },
          {
            role: "user", 
            content: prompt
          }
        ],
        max_tokens: 2500,
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      let narrative;
      try {
        narrative = JSON.parse(content);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.error('Raw content:', content);
        // Use the strategic proposal template as fallback with exact three-act structure
        narrative = {
          executiveSummary: `I'm writing to propose a solution to a challenge that directly impacts your ${data.responses?.automationType === 'internal' ? 'team\'s operational efficiency' : 'business operations'}: the manual process of ${data.responses?.processDescription || 'process automation'}.\n\nRight now, your team spends ${data.calculations?.manual_time_per_task || 0} minutes on this task, occurring ${data.calculations?.task_frequency_per_month || 0} times monthly. This costs you nearly $${data.calculations?.monthly_time_cost || 0} a month in direct labor, but the real cost is the ${data.responses?.commonErrors ? 'errors and rework' : 'friction and inefficiency'} it creates. We estimate ${data.responses?.errorFrequency ? 'error correction and rework' : 'process inefficiencies'} costs you another $${data.calculations?.total_monthly_risk_cost || 0} a month in ${data.responses?.errorImpact || 'lost productivity'}.\n\nAll told, you have a problem worth over $${data.calculations?.total_monthly_manual_cost || 0} every single month.\n\nThis automation initiative represents a strategic opportunity to build automation maturity and differentiate through operational excellence, enabling your team to focus on high-value strategic work while fostering a culture of automation that drives real business value.`,
          currentStateAnalysis: `Current process analysis reveals significant operational inefficiencies in ${data.responses?.processDescription || 'the manual workflow'}. The ${data.responses?.primaryPersonRole || 'responsible team member'} spends ${data.calculations?.manual_time_per_task || 0} minutes per task, with ${data.calculations?.task_frequency_per_month || 0} monthly occurrences. Error patterns include ${data.responses?.commonErrors || 'process inconsistencies'} occurring ${data.responses?.errorFrequency || 'periodically'}, creating additional rework and operational risk. This manual approach represents a total monthly burden of $${data.calculations?.total_monthly_manual_cost || 0} in direct and indirect costs.`,
          proposedSolution: `We can make this entire process ${data.responses?.processDescription?.includes('instant') ? 'instant and flawless' : 'automated and reliable'}. For a one-time project fee of $${data.calculations?.one_time_investment_cost || 0}, we will build ${data.responses?.automationType === 'internal' ? 'an internal automation system' : 'a comprehensive automation solution'} for you. When activated, the automation will ${data.responses?.processSteps ? 'handle the complete workflow' : 'eliminate manual steps'}, every single time. We'll manage this for you for a simple $${data.calculations?.monthly_automation_cost || 0} per month.\n\nThe automation solution will provide comprehensive workflow management, intelligent error handling, and seamless integration with existing systems. Our implementation approach follows proven methodologies to ensure reliable deployment and optimal performance from day one.`,
          financialImpact: `The financial case is clear: this automation will save you nearly $${data.calculations?.annual_savings || 0} next year alone and pay for itself in just ${(data.calculations?.payback_period_months || 0).toFixed(1)} months, delivering a first-year ROI of over ${data.calculations?.first_year_roi_percent || 0}%.\n\nBut this is really about ${data.responses?.automationType === 'internal' ? 'team empowerment and strategic focus' : 'operational excellence and competitive advantage'}. This is about removing ${data.responses?.commonErrors ? 'error-prone manual processes' : 'administrative friction'} so your team can ${data.responses?.primaryPersonRole ? 'focus on high-value strategic work' : 'concentrate on what matters most'}.\n\n**Financial Analysis:**\n• Manual process costs: $${data.calculations?.monthly_time_cost || 0}/month in labor\n• Risk assessment: $${data.calculations?.total_monthly_risk_cost || 0}/month in error expenses\n• Total current burden: $${data.calculations?.total_monthly_manual_cost || 0}/month\n• Monthly savings: $${data.calculations?.net_monthly_savings || 0} net benefit\n• Annual impact: $${data.calculations?.annual_savings || 0} in cost reduction`,
          recommendations: `We recommend immediate implementation to begin building automation maturity and realize these compelling business benefits. The IMPACT methodology validates this as a strategic investment with measurable returns, positioning your organization for sustainable competitive advantage through automation-driven operational excellence. This project represents more than cost savings—it's an investment in building a culture of automation that enables continuous improvement and strategic differentiation in your market.`
        };
      }

      return narrative;
    } catch (error) {
      console.error('Narrative generation error:', error);
      // Fallback with strategic proposal template
      return {
        executiveSummary: `I'm writing to propose a solution to a challenge that directly impacts your ${data.responses?.automationType === 'internal' ? 'team\'s operational efficiency' : 'business operations'}: the manual process of ${data.responses?.processDescription || 'process automation'}.\n\nRight now, your team spends ${data.calculations?.manual_time_per_task || 0} minutes on this task, occurring ${data.calculations?.task_frequency_per_month || 0} times monthly. This costs you nearly $${data.calculations?.monthly_time_cost || 0} a month in direct labor, but the real cost is friction and inefficiency. All told, you have a problem worth over $${data.calculations?.total_monthly_manual_cost || 0} every single month.\n\nThis automation initiative represents a strategic opportunity to build automation maturity and operational excellence.`,
        currentStateAnalysis: `Current process analysis shows ${data.calculations?.manual_time_per_task || 0} minutes per task with ${data.calculations?.task_frequency_per_month || 0} monthly occurrences. Role involvement includes ${data.responses?.primaryPersonRole || 'key personnel'} spending significant time on manual tasks.`,
        proposedSolution: `We can make this entire process automated and reliable. For a one-time project fee of $${data.calculations?.one_time_investment_cost || 0}, we will build ${data.responses?.automationType === 'internal' ? 'an internal automation system' : 'a comprehensive automation solution'} for you. When activated, the automation will eliminate manual steps, every single time. We'll manage this for you for a simple $${data.calculations?.monthly_automation_cost || 0} per month.`,
        financialImpact: `The financial case is clear: this automation will save you nearly $${data.calculations?.annual_savings || 0} next year alone and pay for itself in just ${(data.calculations?.payback_period_months || 0).toFixed(1)} months, delivering a first-year ROI of over ${data.calculations?.first_year_roi_percent || 0}%. But this is really about ${data.responses?.automationType === 'internal' ? 'team empowerment and strategic focus' : 'operational excellence and competitive advantage'}.`,
        recommendations: `We recommend immediate implementation to begin building automation maturity. The IMPACT methodology validates this as a strategic investment with measurable returns.`
      };
    }
  }

  static async generateCaseStudyNarrative(data: {
    responses: any;
    calculations: any;
  }): Promise<{
    title: string;
    executiveSummary: string;
    challenge: {
      title: string;
      situation: string;
      problems: string;
      impact: string;
    };
    solution: {
      title: string;
      deployment: string;
      operation: string;
    };
    results: {
      title: string;
      savings: string;
      roi: string;
      benefits: string;
    };
    lessons: string;
  }> {
    const prompt = `Create a comprehensive case study narrative for a completed automation project using the IMPACT framework data:

Process Details: ${JSON.stringify(data.responses, null, 2)}
Financial Results: ${JSON.stringify(data.calculations, null, 2)}

IMPACT Framework Results (Past Tense - Project Successfully Completed):

I - IDENTIFIED the Problem: We identified $${data.calculations?.total_monthly_manual_cost || 0}/month in manual processing costs
M - MEASURED the Risks: We measured $${data.calculations?.total_monthly_risk_cost || 0}/month in error-related costs and operational risks
P - PROJECTED the Investment: We projected $${data.calculations?.one_time_investment_cost || 0} in upfront development costs
A - ACCOUNTED for Ongoing Costs: We accounted for $${data.calculations?.monthly_automation_cost || 0}/month in maintenance and operational costs
C - CALCULATED the Savings: We calculated $${data.calculations?.net_monthly_savings || 0}/month net savings ($${data.calculations?.annual_savings || 0}/year)
T - TRACKED the Results: We achieved payback in ${data.calculations?.payback_period_months || 0} months with ${data.calculations?.first_year_roi_percent || 0}% ROI

Create a case study with these sections:

1. EXECUTIVE SUMMARY 
   - Lead with achieved ROI: "${data.calculations?.first_year_roi_percent || 0}% return on investment delivered"
   - Highlight annual savings realized: "$${data.calculations?.annual_savings || 0} in annual cost savings achieved"
   - Reference IMPACT framework methodology validation
   - Mention payback period achieved: "${data.calculations?.payback_period_months || 0} months to break even"

2. CHALLENGE (Business problem that was solved)
   - Title: Brief problem statement
   - Situation: Describe the business context before automation
   - Problems: Detail the specific operational challenges
   - Impact: Quantify the cost and risk impacts that were occurring

3. SOLUTION (What was implemented)
   - Title: Brief solution description
   - Deployment: How the automation was implemented
   - Operation: How the automated solution now works

4. RESULTS (Outcomes achieved)
   - Title: Results summary
   - Savings: Specific cost savings delivered
   - ROI: Return on investment achieved with percentages
   - Benefits: Additional operational benefits realized

5. LESSONS (Key learnings from the project)

Requirements:
- Write entirely in PAST TENSE (project completed)
- MUST emphasize actual ROI delivered prominently
- Include all financial figures showing achieved results
- Reference the IMPACT methodology validation
- Use "achieved", "delivered", "realized" language throughout

Return as JSON with the exact structure: { title, executiveSummary, challenge: { title, situation, problems, impact }, solution: { title, deployment, operation }, results: { title, savings, roi, benefits }, lessons }`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2000,
        temperature: 0.3,
      });

      const content = completion.choices[0]?.message?.content || '{}';
      // Clean up common JSON formatting issues from AI responses
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanContent);
    } catch (error) {
      console.error('Case study generation error:', error);
      return {
        title: "Automation Project Case Study",
        executiveSummary: "This automation project successfully delivered significant operational improvements and cost savings.",
        challenge: {
          title: "Operational Challenge",
          situation: "The organization faced manual process inefficiencies.",
          problems: "Time-consuming manual tasks and error-prone workflows.",
          impact: "Significant resource allocation and operational risks."
        },
        solution: {
          title: "Automation Solution",
          deployment: "Implemented automated workflow system.",
          operation: "Streamlined operations with reduced manual intervention."
        },
        results: {
          title: "Delivered Results",
          savings: `Achieved $${data.calculations?.annual_savings || 0} in annual savings.`,
          roi: `Delivered ${data.calculations?.first_year_roi_percent || 0}% return on investment.`,
          benefits: "Improved operational efficiency and reduced error rates."
        },
        lessons: "The IMPACT framework provided valuable structure for quantifying and achieving automation benefits."
      };
    }
  }

  private static formatCalculations(calc: any): string {
    if (calc.monthly_time_cost) {
      return `💰 **Current Cost**: $${calc.monthly_time_cost.toFixed(0)}/month`;
    }
    if (calc.total_monthly_risk_cost) {
      return `⚠️ **Risk Cost**: $${calc.total_monthly_risk_cost.toFixed(0)}/month`;
    }
    if (calc.one_time_investment_cost) {
      return `🔧 **Investment**: $${calc.one_time_investment_cost.toFixed(0)} upfront`;
    }
    if (calc.net_monthly_savings) {
      return `🎯 **Savings**: $${calc.net_monthly_savings.toFixed(0)}/month`;
    }
    return '';
  }
}
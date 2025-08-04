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
    shouldAdvance: boolean;
    clarificationQuestion?: string;
  }> {
    // Format previous responses for context
    const previousAnswers = Object.entries(context.allResponses)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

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
    const prompt = `Create a comprehensive IMPACT framework business narrative using this automation project data:

User Intent: ${data.userIntent}
Process Details: ${JSON.stringify(data.responses, null, 2)}
Financial Calculations: ${JSON.stringify(data.calculations, null, 2)}

IMPACT Framework Analysis:
I - Identify Manual Costs: $${data.calculations?.monthly_time_cost || 0}/month in labor
M - Measure Risk Costs: $${data.calculations?.total_monthly_risk_cost || 0}/month in errors/rework  
P - Plan Investment: $${data.calculations?.one_time_investment_cost || 0} upfront
A - Assess Automation Costs: $${data.calculations?.monthly_automation_cost || 0}/month ongoing
C - Calculate Savings: $${data.calculations?.net_monthly_savings || 0}/month net savings
T - Timeline: ${data.calculations?.payback_period_months || 0} months payback, ${data.calculations?.first_year_roi_percent || 0}% ROI

Create these sections:

1. EXECUTIVE SUMMARY 
   - Lead with the ROI: "${data.calculations?.first_year_roi_percent || 0}% first-year return on investment"
   - Highlight annual savings: "$${data.calculations?.annual_savings || 0} in annual cost savings"
   - Reference IMPACT framework methodology validation
   - Mention payback period: "${data.calculations?.payback_period_months || 0} months to break even"

2. CURRENT STATE ANALYSIS (Detail the I-Identify and M-Measure components: manual costs and risk costs)

3. PROPOSED SOLUTION (Explain P-Plan and A-Assess components: investment and automation costs)  

4. FINANCIAL IMPACT & ROI ANALYSIS
   - Emphasize ROI prominently: "${data.calculations?.first_year_roi_percent || 0}% return on investment"
   - Show IMPACT formula breakdowns with specific dollar amounts
   - Detail the C-Calculate and T-Timeline components
   - Include payback period calculation

5. EXECUTIVE RECOMMENDATIONS 
   - Lead with ROI justification: "With ${data.calculations?.first_year_roi_percent || 0}% ROI, this project delivers exceptional value"
   - Reference IMPACT methodology success and validation

Requirements:
- MUST emphasize ROI prominently in Executive Summary and Financial Impact sections
- Must mention "IMPACT framework" methodology specifically  
- Include all financial figures with ROI emphasized multiple times
- Write in ${data.userIntent === 'case_study' ? 'past tense (completed project)' : 'future tense (proposal)'}
- Reference how the IMPACT analysis validated the business case with strong ROI
- Use "ROI" explicitly at least 3 times throughout the narrative

Return as JSON with the five sections as properties: executiveSummary, currentStateAnalysis, proposedSolution, financialImpact, recommendations.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1500,
        temperature: 0.3,
      });

      const content = completion.choices[0]?.message?.content || '{}';
      // Clean up common JSON formatting issues from AI responses
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanContent);
    } catch (error) {
      console.error('Narrative generation error:', error);
      return {
        executiveSummary: "This automation project presents a significant opportunity for operational efficiency and cost reduction.",
        currentStateAnalysis: "The current manual process requires substantial time investment and presents risk exposure.",
        proposedSolution: "The proposed automation solution will streamline operations and reduce manual intervention.",
        financialImpact: "The financial analysis demonstrates positive ROI and reasonable payback period.",
        recommendations: "We recommend proceeding with implementation to realize these benefits."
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
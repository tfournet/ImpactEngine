import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AIService {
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

    const prompt = `You are Roy, a business case consultant conducting an IMPACT framework interview.

Current context:
- Current step: ${context.currentStep}
- Current question: "${context.currentQuestion}"
- User's latest response: "${context.userResponse}"

Information already gathered:
${previousAnswers}

Your role:
1. Briefly acknowledge their response (1-2 words max, no thanks)
2. Determine if this completes the current question's data requirement
3. Only ask follow-up questions if critical data is still missing for calculations

Guidelines:
- Keep acknowledgment very brief ("Got it." or "Understood.")
- Don't ask follow-up questions unless essential data is missing
- Let the system handle moving to the next question automatically
- Focus on one specific missing piece of information if needed

Respond with brief acknowledgment only. The system will handle question progression.`;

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
        // Look for percentage indicators or numbers that could be percentages
        if (response.includes('%') || /^\d+(\.\d+)?$/.test(response)) {
          return { isValid: true };
        }
        if (response.includes('hour') || response.includes('time')) {
          return {
            isValid: false,
            clarificationMessage: "I need this as a percentage. For example, if 5 out of 100 tasks have errors, that would be 5%."
          };
        }
        break;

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
    const prompt = `As an expert business analyst, create a professional business case narrative using this automation project data:

User Intent: ${data.userIntent}
Process Details: ${JSON.stringify(data.responses, null, 2)}
Financial Calculations: ${JSON.stringify(data.calculations, null, 2)}

Create a comprehensive business case with these sections:

1. EXECUTIVE SUMMARY (2-3 sentences highlighting the opportunity)
2. CURRENT STATE ANALYSIS (describe the manual process, costs, and risks professionally)
3. PROPOSED SOLUTION (detail the automation approach and investment)
4. FINANCIAL IMPACT (ROI, savings, payback period with specific numbers)
5. RECOMMENDATIONS (next steps and implementation guidance)

Requirements:
- Rewrite user inputs into professional business language
- Convert casual descriptions into formal process analysis
- Use specific financial figures from calculations
- Create compelling, cohesive narratives
- Write in ${data.userIntent === 'case_study' ? 'past tense (completed project)' : 'future tense (proposal)'}

Return as JSON with the five sections as properties.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1500,
        temperature: 0.3,
      });

      const content = completion.choices[0]?.message?.content || '{}';
      return JSON.parse(content);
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
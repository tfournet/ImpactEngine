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
  }): Promise<{
    response: string;
    shouldShowCalculations: boolean;
    calculationSummary?: string;
  }> {
    const prompt = `You are Roy, a business case consultant conducting an IMPACT framework interview.

Current context:
- Step: ${context.currentStep}
- Question: ${context.currentQuestion}
- User response: "${context.userResponse}"
- Process: ${context.processDescription || 'Not yet defined'}

Your role:
1. Extract the essential information needed for ROI calculations and business case narrative
2. Only ask clarifying questions if critical data is missing for calculations (time, frequency, rates, costs)
3. Accept reasonable estimates and move the conversation forward efficiently
4. Focus on business impact over process minutiae

Guidelines:
- Ask only ONE question at a time
- Only ask questions essential for calculating ROI, costs, or time savings
- Accept descriptive responses and extract what's needed for the business case
- Don't probe for unnecessary details that don't affect financial calculations
- If they provide sufficient information to proceed, acknowledge and continue
- Prioritize gathering: time per task, frequency, hourly rates, error rates, investment costs

Keep the conversation moving toward a complete business case. Ask only what's essential for calculations, one question at a time.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 300,
        temperature: 0.7,
      });

      return {
        response: completion.choices[0]?.message?.content || "Got it. Let me continue with the next question.",
        shouldShowCalculations: context.calculations && Object.keys(context.calculations).length > 0,
        calculationSummary: context.calculations ? this.formatCalculations(context.calculations) : undefined
      };
    } catch (error) {
      console.error('AI Service error:', error);
      return {
        response: "I'll continue with the next question.",
        shouldShowCalculations: false
      };
    }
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
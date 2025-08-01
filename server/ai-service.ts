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
    // Format previous responses for context
    const previousAnswers = Object.entries(context.allResponses)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    const prompt = `You are Roy, a business case consultant conducting an IMPACT framework interview.

Current context:
- Current step: ${context.currentStep}
- Current question: "${context.currentQuestion}"
- User's latest response: "${context.userResponse}"

Information already gathered:
${previousAnswers}

Your role:
1. Review what information has already been provided above
2. DON'T ask for information that's already been answered
3. Only ask for missing critical data needed for ROI calculations
4. Keep questions descriptive so users know how to answer
5. Acknowledge their response and move forward efficiently

Essential data needed (only ask if missing):
- Time per task, frequency, hourly rates, error rates, investment costs

Guidelines:
- Ask only ONE question at a time about ONE specific part/aspect
- Don't repeat questions about information already provided
- Keep questions descriptive but focused on a single topic
- Break complex topics into individual, focused questions
- Move the conversation forward toward completing the business case

Respond with acknowledgment and next question if needed. Focus on one specific aspect only.`;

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
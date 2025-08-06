import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AIService {
  static async generateProcessName(processDescription: string): Promise<string> {
    if (!processDescription || processDescription.trim().length === 0) {
      return "Manual Process";
    }

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "Generate a concise, professional process name (2-4 words max) based on the user's description. Return only the process name, no extra text or quotes."
          },
          {
            role: "user",
            content: `Create a professional process name for: "${processDescription}"`
          }
        ],
        max_tokens: 20,
        temperature: 0.3,
      });

      const processName = completion.choices[0]?.message?.content?.trim();
      return processName || this.extractProcessName(processDescription);
    } catch (error) {
      console.error('AI process name generation failed:', error);
      return this.extractProcessName(processDescription);
    }
  }

  static extractProcessName(processDescription: string): string {
    if (!processDescription) return "Manual Process";
    
    // Extract key words and create a concise name
    const words = processDescription.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(' ')
      .filter(word => word.length > 2)
      .filter(word => !['the', 'and', 'for', 'with', 'manual', 'process'].includes(word));
    
    if (words.length === 0) return "Manual Process";
    
    // Take first 2-3 meaningful words and capitalize
    const processName = words.slice(0, 3)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return processName || "Manual Process";
  }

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
    
    // Only reject truly empty responses
    if (cleanResponse.length < 1) {
      return {
        isValid: false,
        reason: 'Response too short',
        reaskQuestion: this.generateClarificationQuestion(question, 'short')
      };
    }
    
    // Accept most user responses - be lenient to avoid annoying users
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

  static async generateContextualReview(responses: any, calculations: any): Promise<{
    needsQuestions: boolean;
    questions: string[];
  }> {
    const automationType = responses.automationType || 'external';
    const isInternal = automationType === 'internal';
    
    const prompt = `You are Roy, a business case consultant. Analyze this ${isInternal ? 'internal' : 'client'} automation data and identify what specific information needs clarification for accurate ROI calculations.

AUTOMATION DATA:
Process: ${responses.processDescription || 'Not provided'}
Steps: ${responses.processSteps || 'Not provided'}
Current Time: ${responses.currentTimePerTask} ${responses.currentTimeUnit} per task
Task Frequency: ${responses.taskFrequency} times per month
Primary Person: ${responses.primaryPersonRole} at $${responses.primaryPersonRate}/hour
Error Frequency: ${responses.errorFrequency || 'Not provided'}
Error Impact: ${responses.errorImpact || 'Not provided'}
Implementation Time: ${responses.implementationTime} hours at $${responses.implementationRate}/hour
Ongoing Costs: ${responses.ongoingCostDescription} - $${responses.ongoingCost}/${responses.ongoingCostFrequency}

CALCULATIONS:
Monthly Labor Cost: $${calculations.monthlyLaborCost || 'Not calculated'}
Annual Savings: $${calculations.annualSavings || 'Not calculated'}
Payback Period: ${calculations.paybackMonths || 'Not calculated'} months

INSTRUCTIONS:
1. ONLY ask questions if missing data would significantly impact ROI calculation accuracy by 20%+ 
2. If ALL core data exists for reliable calculations, respond with: {"needsQuestions": false, "questions": []}
3. Accept reasonable estimates - don't ask for precision when estimates are sufficient
4. Generate maximum 1 targeted question that references actual user data
5. Focus ONLY on critical gaps: unclear time estimates, missing frequency data, or ambiguous error costs that substantially affect calculations

Examples of questions ONLY ask if they significantly impact calculations:
- "You mentioned password resets happen 45 times monthly - are any of these after-hours at premium rates, or are they all during regular business hours?" (ONLY if after-hours rates would materially change costs)
- "When errors happen '1 in 20 times' and require 30 minutes to fix - does this mean 30 minutes of additional work, or does it replace the original 15-minute task?" (ONLY if error handling method significantly changes cost calculation)

Respond with valid JSON only:`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 400,
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0]?.message?.content || '{"needsQuestions": false, "questions": []}');
      
      return {
        needsQuestions: result.needsQuestions || false,
        questions: result.questions || []
      };
    } catch (error) {
      console.error('AI contextual review failed:', error);
      return {
        needsQuestions: false,
        questions: []
      };
    }
  }

  static async generateContextualFollowUp(responses: any, userResponse: string, calculations: any): Promise<{
    needsFollowUp: boolean;
    question?: string;
  }> {
    const automationType = responses.automationType || 'external';
    const isInternal = automationType === 'internal';
    
    const prompt = `You are Roy, a business case consultant. The user just provided this response: "${userResponse}"

CONTEXT - ${isInternal ? 'Internal' : 'Client'} automation project:
Process: ${responses.processDescription || 'Not provided'}
Current calculations show: $${calculations.monthlyLaborCost || 0}/month labor cost, $${calculations.annualSavings || 0}/year savings

INSTRUCTIONS:
1. ONLY follow up if the response is truly unclear and missing critical calculation data
2. If sufficient for reasonable ROI estimates, respond: {"needsFollowUp": false}
3. Accept vague responses if they don't materially impact calculations by 20%+
4. Generate follow-up ONLY when essential data is genuinely missing for accurate calculations

Examples of follow-ups (ONLY when essential):
- "You mentioned 'sometimes after hours' - roughly what percentage? This only matters if after-hours rates are significantly different." (ONLY if premium rates apply)
- "When you say 'pretty quick' for a process that happens 100+ times monthly - is it closer to 2 minutes or 20 minutes? The scale makes precision important for accurate ROI." (ONLY for high-frequency tasks where time precision matters)

Respond with valid JSON only:`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 300,
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0]?.message?.content || '{"needsFollowUp": false}');
      
      return {
        needsFollowUp: result.needsFollowUp || false,
        question: result.question
      };
    } catch (error) {
      console.error('AI contextual follow-up failed:', error);
      return {
        needsFollowUp: false
      };
    }
  }

  static generateClarificationQuestion(originalQuestion: string, type: string): string {
    const alternatives = {
      vague: [
        "Could you provide a bit more detail on that?",
        "That helps! Could you give me a rough estimate?",
        "What would be your best guess on that?"
      ],
      short: [
        "Could you provide a bit more detail?",
        "I'd like to understand that better - could you elaborate?",
        "What would you say about that?"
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

  static formatCurrency(value: number): string {
    if (value === undefined || value === null) return "0";
    // Check if the number has meaningful decimals
    const hasDecimals = (value % 1) !== 0;
    if (hasDecimals) {
      return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    } else {
      return value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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
    const prompt = `You are a strategic consultant writing a persuasive automation proposal. Your primary goal is to shift the conversation away from cost toward value delivered using the IMPACT framework data.

CRITICAL FORMATTING RULES:
1. You MUST follow the unbreakable three-act story structure exactly as specified
2. NEVER include section titles like "Executive Summary", "Current State Analysis", etc. in your content - the UI already provides these headers
3. Start each section with the actual content, not a title or header
4. Do not use H1, H2, H3 tags or markdown headers - use only formatting within paragraphs

AUTOMATION TYPE AND LANGUAGE REQUIREMENTS:
${data.responses?.automationType === 'internal' ? 
  `🏢 INTERNAL AUTOMATION - Writing as internal team member to leadership:
  - Use "We", "our team", "our organization" throughout
  - Cost terminology: "internal investment" (not "project fee"), "internal cost" (not "management fee")
  - Management: "our team will manage" or "we will handle internally"
  - Perspective: Internal efficiency improvement for our own operations` :
  `🤝 EXTERNAL AUTOMATION - Writing as consultant to client:
  - Use "You", "your team", "your organization" throughout  
  - Cost terminology: "project fee" for upfront, "we'll manage this for you" for ongoing
  - Management: "we'll handle this for you" or "our team will manage this"
  - Perspective: Service provider offering automation solution to client`}

AUTOMATION DATA:
- Process: ${data.responses?.processDescription || 'process automation'}
- Manual time per task: ${data.calculations?.manual_time_per_task || 0} minutes
- Task frequency: ${data.calculations?.task_frequency_per_month || 0} times monthly
- Monthly labor cost: $${this.formatCurrency(data.calculations?.monthly_time_cost || 0)}
- Monthly risk cost: $${this.formatCurrency(data.calculations?.total_monthly_risk_cost || 0)}
- Total monthly burden: $${this.formatCurrency(data.calculations?.total_monthly_manual_cost || 0)}
- One-time investment: $${this.formatCurrency(data.calculations?.one_time_investment_cost || 0)}
- Monthly automation cost: $${this.formatCurrency(data.calculations?.monthly_automation_cost || 0)}
- Annual savings: $${this.formatCurrency(data.calculations?.annual_savings || 0)}
- Payback period: ${(data.calculations?.payback_period_months || 0).toFixed(1)} months
- First-year ROI: ${data.calculations?.first_year_roi_percent || 0}%
${data.responses?.keyPoints ? `- Additional Key Points: ${data.responses.keyPoints}` : ''}

THE PROBLEM (The "Before" Snapshot)
Use this EXACT template - adapt the bracketed content to the specific data:

"${data.responses?.automationType === 'internal' ? 'We have identified' : 'I\'m writing to propose'} a solution to a challenge that directly impacts ${data.responses?.automationType === 'internal' ? 'our team\'s operational efficiency' : 'your business operations'}: the manual process of ${data.responses?.processDescription || 'process automation'}.

Right now, ${data.responses?.automationType === 'internal' ? 'our team spends' : 'your team spends'} **${data.calculations?.manual_time_per_task || 0} minutes** on this task, occurring **${data.calculations?.task_frequency_per_month || 0} times monthly**. The real cost is the ${data.responses?.commonErrors ? '**errors and rework**' : '**friction and inefficiency**'} it creates, along with the **lost productivity** and **operational bottlenecks** that ripple through ${data.responses?.automationType === 'internal' ? 'our' : 'your'} business operations.

${data.responses?.errorFrequency ? 'Error correction and rework create additional operational burden' : 'Process inefficiencies compound monthly'}, affecting ${
  data.responses?.processDescription?.toLowerCase().includes('onboarding') || data.responses?.processDescription?.toLowerCase().includes('employee') || data.responses?.processDescription?.toLowerCase().includes('user') || data.responses?.processDescription?.toLowerCase().includes('account') ? 
  '**employee productivity delays, security vulnerabilities from incorrect permissions, compliance risks, and frustrated new hires**' :
  data.responses?.errorImpact || '**team productivity and business outcomes**'
}."

Then add ONE paragraph about automation culture and strategic value.

THE SOLUTION (The Investment as an Enabler)
Use this EXACT template - adapt the bracketed content to the specific data:

"We can make this entire process ${data.responses?.processDescription?.includes('instant') ? '**instant and flawless**' : '**automated and reliable**'}. ${data.responses?.automationType === 'internal' 
  ? `For an engineering time investment of ${data.responses?.implementationTime || 0} hours, we will build an internal automation system. When activated, the automation will ${data.responses?.processSteps ? '**handle the complete workflow**' : '**eliminate manual steps**'}, every single time. Our team will manage the ongoing maintenance and operations.`
  : `For a one-time project fee, we will build a comprehensive automation solution for you. When activated, the automation will ${data.responses?.processSteps ? '**handle the complete workflow**' : '**eliminate manual steps**'}, every single time. We'll manage this for you with simple monthly maintenance.`
}

IMPORTANT: When automationType is 'internal', use language like:
- "internal investment" instead of "project fee"
- "our team will manage" instead of "we'll manage this for you"
- Remove unnecessary quotation marks around solution descriptions

When automationType is 'external', use language like:
- "project fee" for upfront costs
- "we'll manage this for you" for ongoing costs

Then add 1-2 paragraphs about specific automation capabilities and implementation approach.

THE FUTURE STATE (The "After" Snapshot)  
Use this EXACT two-part structure:

**Lead with Financial IMPACT**
"The financial case is clear: this automation will save ${data.responses?.automationType === 'internal' ? 'us' : 'you'} **$${this.formatCurrency(data.calculations?.annual_savings || 0)}** next year alone and pay for itself in just **${(data.calculations?.payback_period_months || 0).toFixed(1)} months**, delivering a first-year ROI of over **${data.calculations?.first_year_roi_percent || 0}%**."

**Pivot to Strategic Vision**
Choose the most relevant core benefit and connect to unlocked potential:

${data.responses?.commonErrors ? 
  `"But this is really about **accuracy and reliability**. This is about removing **error-prone manual processes** so ${data.responses?.automationType === 'internal' ? 'our team has' : 'your team has'} **100% confidence** in ${data.responses?.processDescription?.includes('billing') ? 'billing' : 'operations'} and can focus on ${data.responses?.automationType === 'internal' ? 'strategic initiatives' : 'client relationships'} without worrying about costly mistakes."` :
  
  data.responses?.primaryPersonRole?.toLowerCase().includes('creative') || data.responses?.processDescription?.includes('design') ?
  `"But this is really about **speed and innovation**. This is about removing **every ounce of administrative friction** so ${data.responses?.automationType === 'internal' ? 'our creative team' : 'your creative team'} can go from concept to execution in minutes, not hours."` :
  
  data.responses?.primaryPersonRole?.toLowerCase().includes('manager') || data.responses?.primaryPersonRole?.toLowerCase().includes('director') ?
  `"But this is really about **strategic focus**. This is about removing **tedious manual tasks** so ${data.responses?.automationType === 'internal' ? 'our leadership team' : 'your management team'} can focus on high-value strategic work that drives growth."` :
  
  `"But this is really about **${data.responses?.automationType === 'internal' ? 'team empowerment' : 'operational excellence'}**. This is about removing **administrative friction** so ${data.responses?.automationType === 'internal' ? 'our team' : 'your team'} can focus on the engaging, high-value work ${data.responses?.automationType === 'internal' ? 'we' : 'you'} hired them to do."`
}

Then provide comprehensive future state benefits including:
- Financial improvements with bullet points
- Operational improvements (speed, accuracy, reliability)
- Strategic benefits (team focus, competitive advantage)
- Employee satisfaction improvements
Use HTML/markdown formatting for emphasis and structure.

TONE AND PERSPECTIVE: 
${data.responses?.automationType === 'internal' ? 
  '🏢 INTERNAL PROPOSAL TONE: Professional team member presenting to leadership - strategic focus, emphasize team efficiency and operational excellence' : 
  '🤝 EXTERNAL PROPOSAL TONE: Expert consultant presenting to client - emphasize competitive advantage and business transformation'}

VOICE GUIDELINES:
- Focus on automation culture and community-driven differentiation
- Use MSP-appropriate language bridging technical capability with business outcomes
- Emphasize building automation maturity and solving real business problems
- Avoid generic corporate speak - use specific, actionable automation benefits

FORMATTING INSTRUCTIONS:
- Use HTML or Markdown formatting to enhance readability and emphasis
- Use <strong> tags or **bold** for key financial figures, benefits, and important points
- Use bullet points (• or <ul><li>) for lists and breakdowns
- Use <em> or *italics* for emphasis on strategic concepts
- Break content into clear paragraphs with proper spacing
- Use headers like <h3> or ### for section organization where appropriate
- Format dollar amounts, percentages, and timeframes with bold formatting
- Create visual hierarchy with formatting to guide reader attention

🚨 CRITICAL LANGUAGE ENFORCEMENT:
${data.responses?.automationType === 'internal' ? 
  `INTERNAL AUTOMATION RULES:
  ✅ Use: "We", "our team", "our organization", "internal investment", "internal cost"
  ✅ Management: "our team will manage", "we will handle internally"  
  ❌ NEVER use: "project fee", "we'll manage this for you", "your team"` :
  `EXTERNAL AUTOMATION RULES:
  ✅ Use: "You", "your team", "your organization", "project fee", "we'll manage this for you"
  ✅ Management: "we'll handle this for you", "our team will manage this"
  ❌ NEVER use: "internal investment", "our team spends", "we have identified"`}

Return as JSON: {
  "executiveSummary": "Problem statement content without dollar costs - NO SECTION TITLES, start immediately with content. Use HTML/markdown formatting for emphasis and structure",
  "currentStateAnalysis": "Tell the current state story as a compelling narrative about real people doing real work. NO SECTION TITLES OR HEADERS. Start immediately with who is involved and what they're actually doing day-to-day. Paint the picture of the manual process, then reveal the true cost impact with financial figures woven naturally into the story. Avoid technical terminology - write like you're explaining to a business executive. Use HTML/markdown formatting for financial emphasis.",
  "proposedSolution": "Solution content with proper internal/external language - NO SECTION TITLES OR HEADERS like 'The Solution'. Start immediately with the actual solution content. Use HTML/markdown formatting for solution benefits and capabilities", 
  "futureState": "Future state content following the two-part structure: financial impact followed by strategic vision. NO SECTION TITLES OR HEADERS. Start immediately with the financial case content. Include comprehensive future state benefits: financial improvements, operational improvements (speed/accuracy/reliability), strategic benefits (team focus/competitive advantage), and employee satisfaction. Use HTML/markdown formatting for emphasis and structure."
}`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a strategic business consultant. Follow the exact templates provided. Return only valid JSON with the 4 required sections: executiveSummary, currentStateAnalysis, proposedSolution, and futureState. Use HTML or Markdown formatting to enhance readability - bold key figures, use bullet points for lists, create visual hierarchy. CRITICAL: Do not include section titles or headers in the content - start each section with the actual content immediately. The UI already provides section headers."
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
        
        // Clean up any duplicate titles in the generated content
        if (narrative && typeof narrative === 'object') {
          narrative = {
            executiveSummary: this.removeDuplicateTitles(narrative.executiveSummary || '', 'Executive Summary'),
            currentStateAnalysis: this.removeDuplicateTitles(narrative.currentStateAnalysis || '', 'Current State Analysis'),
            proposedSolution: this.removeDuplicateTitles(narrative.proposedSolution || '', 'Proposed Solution'),
            financialImpact: this.removeDuplicateTitles(narrative.financialImpact || narrative.futureState || '', 'Financial Impact'),
            recommendations: this.removeDuplicateTitles(narrative.recommendations || '', 'Recommendations')
          };
        }
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.error('Raw content:', content);
        // Use the strategic proposal template as fallback with exact three-act structure
        narrative = {
          executiveSummary: `${data.responses?.automationType === 'internal' ? 'We have identified' : 'I\'m writing to propose'} a solution to a challenge that directly impacts ${data.responses?.automationType === 'internal' ? 'our team\'s operational efficiency' : 'your business operations'}: the manual process of ${data.responses?.processDescription || 'process automation'}.\n\nRight now, ${data.responses?.automationType === 'internal' ? 'our team spends' : 'your team spends'} **${data.calculations?.manual_time_per_task || 0} minutes** on this task, occurring **${data.calculations?.task_frequency_per_month || 0} times monthly**. The real cost is the ${data.responses?.commonErrors ? '**errors and rework**' : '**friction and inefficiency**'} it creates, along with the **lost productivity** and **operational bottlenecks** that ripple through ${data.responses?.automationType === 'internal' ? 'our' : 'your'} business operations.\n\nThis automation initiative represents a strategic opportunity to build automation maturity and differentiate through operational excellence, enabling ${data.responses?.automationType === 'internal' ? 'our team' : 'your team'} to focus on high-value strategic work while fostering a culture of automation that drives real business value.`,
          currentStateAnalysis: `Every month, ${data.responses?.automationType === 'internal' ? 'our' : 'your'} ${data.responses?.primaryPersonRole || 'team member'} sits down to handle ${data.responses?.processDescription || 'this process'} **${data.calculations?.task_frequency_per_month || 0} times**. Each time, it takes them a full **${data.calculations?.manual_time_per_task || 0} minutes** of focused work.\n\nThat means ${data.responses?.automationType === 'internal' ? 'we\'re' : 'you\'re'} investing **${((data.calculations?.manual_time_per_task || 0) * (data.calculations?.task_frequency_per_month || 0) / 60).toFixed(1)} hours every month** just on this one process. At $${data.calculations?.primary_employee_hourly_rate || 0} per hour, ${data.responses?.automationType === 'internal' ? 'we\'re' : 'you\'re'} spending **$${data.calculations?.monthly_time_cost || 0} monthly** in labor costs alone.\n\nBut here's where it gets expensive: ${data.responses?.errorFrequency ? `about ${data.responses.errorFrequency} of the time, something goes wrong` : 'mistakes happen'}. ${data.responses?.commonErrors ? `Common issues include ${data.responses.commonErrors.toLowerCase()}` : 'When errors occur'}, someone has to drop what they're doing to fix it, adding another **$${data.calculations?.total_monthly_risk_cost || 0} monthly** in rework and recovery costs.\n\nAll told, this single process is costing ${data.responses?.automationType === 'internal' ? 'us' : 'you'} **$${data.calculations?.total_monthly_manual_cost || 0} every month** in direct operational expenses.`,
          proposedSolution: data.responses?.automationType === 'internal' 
            ? `We can make this entire process **automated and reliable**. For an engineering time investment of ${data.responses?.implementationTime || 0} hours, we will build an internal automation system. When activated, the automation will **handle the complete workflow**, every single time. Our team will manage the ongoing maintenance and operations.\n\nThe automation solution will provide **comprehensive workflow management**, **intelligent error handling**, and **seamless integration** with existing systems. Our implementation approach follows proven methodologies to ensure reliable deployment and optimal performance from day one.`
            : `We can make this entire process **automated and reliable**. For a one-time project fee, we will build a comprehensive automation solution for you. When activated, the automation will **handle the complete workflow**, every single time. We'll manage this for you with simple monthly maintenance.\n\nThe automation solution will provide **comprehensive workflow management**, **intelligent error handling**, and **seamless integration** with existing systems. Our implementation approach follows proven methodologies to ensure reliable deployment and optimal performance from day one.`,
          financialImpact: `The financial case is clear: this automation will save ${data.responses?.automationType === 'internal' ? 'us' : 'you'} nearly **$${data.calculations?.annual_savings || 0}** next year alone and pay for itself in just **${(data.calculations?.payback_period_months || 0).toFixed(1)} months**, delivering a first-year ROI of over **${data.calculations?.first_year_roi_percent || 0}%**.\n\nBut this is really about ${data.responses?.automationType === 'internal' ? '**team empowerment and strategic focus**' : '**operational excellence and competitive advantage**'}. This is about removing ${data.responses?.commonErrors ? '**error-prone manual processes**' : '**administrative friction**'} so ${data.responses?.automationType === 'internal' ? 'our team' : 'your team'} can ${data.responses?.primaryPersonRole ? '**focus on high-value strategic work**' : '**concentrate on what matters most**'}.\n\n**Financial Analysis:**\n• Manual process costs: **$${data.calculations?.monthly_time_cost || 0}/month** in labor\n• Risk assessment: **$${data.calculations?.total_monthly_risk_cost || 0}/month** in error expenses\n• Total current burden: **$${data.calculations?.total_monthly_manual_cost || 0}/month**\n• Monthly savings: **$${data.calculations?.net_monthly_savings || 0}** net benefit\n• Annual impact: **$${data.calculations?.annual_savings || 0}** in cost reduction`,
          recommendations: `Based on this comprehensive analysis, we strongly recommend proceeding with this automation initiative. The compelling ROI of **${data.calculations?.first_year_roi_percent || 0}%** and rapid payback period of **${(data.calculations?.payback_period_months || 0).toFixed(1)} months** make this an excellent strategic investment for ${data.responses?.automationType === 'internal' ? 'our organization' : 'your business'}.`
        };
      }

      return narrative;
    } catch (error) {
      console.error('Narrative generation error:', error);
      // Fallback with strategic proposal template
      return {
        executiveSummary: `${data.responses?.automationType === 'internal' ? 'We have identified' : 'I\'m writing to propose'} a solution to a challenge that directly impacts ${data.responses?.automationType === 'internal' ? 'our team\'s operational efficiency' : 'your business operations'}: the manual process of ${data.responses?.processDescription || 'process automation'}.\n\nRight now, ${data.responses?.automationType === 'internal' ? 'our team spends' : 'your team spends'} **${data.calculations?.manual_time_per_task || 0} minutes** on this task, occurring **${data.calculations?.task_frequency_per_month || 0} times monthly**. The real cost is the **friction and inefficiency** it creates, along with the **lost productivity** that ripples through ${data.responses?.automationType === 'internal' ? 'our' : 'your'} business operations.\n\nThis automation initiative represents a strategic opportunity to build automation maturity and operational excellence.`,
        currentStateAnalysis: `Every month, ${data.responses?.automationType === 'internal' ? 'our' : 'your'} ${data.responses?.primaryPersonRole || 'team member'} sits down to handle this process **${data.calculations?.task_frequency_per_month || 0} times**. Each time, it takes them **${data.calculations?.manual_time_per_task || 0} minutes** of focused work - time that could be spent on higher-value activities.\n\nThat adds up to **${((data.calculations?.manual_time_per_task || 0) * (data.calculations?.task_frequency_per_month || 0) / 60).toFixed(1)} hours every month** just on this one process. At $${data.calculations?.primary_employee_hourly_rate || 0} per hour, ${data.responses?.automationType === 'internal' ? 'we\'re' : 'you\'re'} spending **$${data.calculations?.monthly_time_cost || 0} monthly** in direct labor costs.\n\nBeyond the time investment, ${data.responses?.automationType === 'internal' ? 'we' : 'you'} face additional costs from process inefficiencies and occasional rework, adding **$${data.calculations?.total_monthly_risk_cost || 0} monthly** to ${data.responses?.automationType === 'internal' ? 'our' : 'your'} operational burden.\n\nIn total, this process costs ${data.responses?.automationType === 'internal' ? 'us' : 'you'} **$${data.calculations?.total_monthly_manual_cost || 0} every month** - money that could be reinvested in growth and strategic initiatives.`,
        proposedSolution: data.responses?.automationType === 'internal' 
          ? `We can make this entire process **automated and reliable**. For an engineering time investment of ${data.responses?.implementationTime || 0} hours, we will build an internal automation system. When activated, the automation will **eliminate manual steps**, every single time. Our team will manage the ongoing maintenance and operations.`
          : `We can make this entire process **automated and reliable**. For a one-time project fee, we will build a comprehensive automation solution for you. When activated, the automation will **eliminate manual steps**, every single time. We'll manage this for you with simple monthly maintenance.`,
        financialImpact: `The financial case is clear: this automation will save you nearly **$${data.calculations?.annual_savings || 0}** next year alone and pay for itself in just **${(data.calculations?.payback_period_months || 0).toFixed(1)} months**, delivering a first-year ROI of over **${data.calculations?.first_year_roi_percent || 0}%**. But this is really about ${data.responses?.automationType === 'internal' ? '**team empowerment and strategic focus**' : '**operational excellence and competitive advantage**'}.`,
        recommendations: 'Based on this analysis, we recommend proceeding with this automation initiative to achieve the projected benefits and ROI.'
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

CRITICAL FORMATTING RULES:
1. NEVER include section titles like "Executive Summary", "Challenge", etc. in your content - the UI already provides these headers
2. Start each section with the actual content, not a title or header
3. Use HTML formatting (<strong>, <p>, <ul>, <li>) for structure
4. Write in past tense - this is a completed project case study

IMPACT Framework Results (Past Tense - Project Successfully Completed):

I - IDENTIFIED the Problem: We identified $${data.calculations?.total_monthly_manual_cost || 0}/month in manual processing costs
M - MEASURED the Risks: We measured $${data.calculations?.total_monthly_risk_cost || 0}/month in error-related costs and operational risks
P - PROJECTED the Investment: We projected $${data.calculations?.one_time_investment_cost || 0} in upfront development costs
A - ACCOUNTED for Ongoing Costs: We accounted for $${data.calculations?.monthly_automation_cost || 0}/month in maintenance and operational costs
C - CALCULATED the Savings: We achieved $${data.calculations?.net_monthly_savings || 0}/month net savings ($${data.calculations?.annual_savings || 0}/year)
T - TRACKED the Results: We delivered payback in ${data.calculations?.payback_period_months || 0} months with ${data.calculations?.first_year_roi_percent || 0}% ROI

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

  // Utility function to remove duplicate titles and unwanted headers
  static removeDuplicateTitles(content: string, expectedTitle: string): string {
    if (!content) return content;
    
    // Remove HTML title tags that duplicate the section headers
    content = content.replace(/<h[1-6][^>]*>\s*Executive Summary\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*Current State Analysis\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*Proposed Solution\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*Financial Impact\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*Recommendations\s*<\/h[1-6]>/gi, '');
    
    // Remove other potential instruction headers
    content = content.replace(/<h[1-6][^>]*>\s*Pivot to Strategic Vision\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*THE PROBLEM\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*THE SOLUTION\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*THE FUTURE STATE\s*<\/h[1-6]>/gi, '');
    
    // Remove specific problematic headers from the screenshots
    content = content.replace(/<h[1-6][^>]*>\s*The Solution: Automation as an Enabler\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*The Challenge We Face\s*<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*Identifying Our Operational Challenge\s*<\/h[1-6]>/gi, '');
    
    // Remove any markdown headers at the start of content
    content = content.replace(/^#+\s*[^\n]+\n/gm, '');
    
    // Remove headers that start with common patterns
    content = content.replace(/<h[1-6][^>]*>\s*The\s+[^<]+<\/h[1-6]>/gi, '');
    content = content.replace(/<h[1-6][^>]*>\s*Our\s+[^<]+<\/h[1-6]>/gi, '');
    
    return content.trim();
  }
}
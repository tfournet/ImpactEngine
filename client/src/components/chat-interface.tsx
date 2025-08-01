import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Send, Calculator, RotateCcw } from "lucide-react";
import type { ChatMessage, UserIntent, InterviewState } from "@/types/interview";
import { IMPACT_STEPS, getNextStep, getStepByID, shouldShowFollowUp, generateFollowUpQuestion } from "@/lib/impact-framework";
import { BOT_CONFIG } from "@/config/constants";
import { apiRequest } from "@/lib/queryClient";

interface ChatInterfaceProps {
  interviewState: InterviewState;
  onStateUpdate: (updates: Partial<InterviewState>) => void;
  onComplete: () => void;
  onReset?: () => void;
}

export default function ChatInterface({ interviewState, onStateUpdate, onComplete, onReset }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [waitingForFollowUp, setWaitingForFollowUp] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize with welcome message
    if (messages.length === 0) {
      addBotMessage(
        BOT_CONFIG.welcomeMessage,
        false,
        <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
          <p className="text-foreground mb-4 text-sm">Choose your goal to get started:</p>
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => handleIntentSelection('proposal')}
              className="bg-primary hover:bg-primary/90 text-primary-foreground w-full justify-start"
              size="lg"
            >
              <Calculator className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-semibold">Future Automation (Proposal)</div>
                <div className="text-xs opacity-80">Build a business case for planned automation</div>
              </div>
            </Button>
            <Button
              onClick={() => handleIntentSelection('case_study')}
              className="bg-green-600 hover:bg-green-700 text-white w-full justify-start"
              size="lg"
            >
              <div className="w-5 h-5 mr-3 text-lg">📈</div>
              <div className="text-left">
                <div className="font-semibold">Completed Automation (Case Study)</div>
                <div className="text-xs opacity-80">Document results of finished automation</div>
              </div>
            </Button>
          </div>
        </div>
      );
    }
  }, []);

  useEffect(() => {
    // Always scroll to bottom when new messages arrive, with slight delay for rendering
    setTimeout(scrollToBottom, 100);
  }, [messages]);

  const scrollToBottom = () => {
    // Scroll within the chat container only, not the whole page
    const chatContainer = messagesEndRef.current?.parentElement;
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  const addBotMessage = (content: string, typing: boolean = false, customContent?: React.ReactNode) => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'bot',
      content,
      timestamp: new Date(),
      isTyping: typing
    };

    setMessages(prev => [...prev, message]);

    if (customContent) {
      setTimeout(() => {
        setMessages(prev => prev.map(msg => 
          msg.id === message.id 
            ? { ...msg, content: content, isTyping: false, customContent }
            : msg
        ));
      }, 100);
    }

    return message;
  };

  const addUserMessage = (content: string) => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, message]);
    return message;
  };

  const showTypingIndicator = () => {
    setIsTyping(true);
    return new Promise(resolve => {
      setTimeout(() => {
        setIsTyping(false);
        resolve(void 0);
      }, 1000 + Math.random() * 1500);
    });
  };

  const handleIntentSelection = async (intent: UserIntent) => {
    addUserMessage(intent === 'proposal' ? 'Future Automation (Proposal)' : 'Completed Automation (Case Study)');
    
    onStateUpdate({ 
      userIntent: intent, 
      currentPhase: 1, 
      currentStep: 'I' 
    });

    await showTypingIndicator();
    
    const firstStep = IMPACT_STEPS[0];
    const welcomeMessage = `Excellent! Let's start with **Phase 1: Quantify the Problem**.
    
First, I need to understand the manual process. ${firstStep.questions[0].text}

*${firstStep.questions[0].example}*`;

    addBotMessage(welcomeMessage);
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim() || !interviewState.userIntent) return;

    const userMessage = currentInput.trim();
    addUserMessage(userMessage);
    setCurrentInput("");
    
    // Manually scroll after user message to ensure it's visible
    setTimeout(scrollToBottom, 100);

    // Process the response
    const currentStep = getStepByID(interviewState.currentStep);
    if (!currentStep) return;

    const currentQuestion = currentStep.questions[currentQuestionIndex];
    if (!currentQuestion) return;

    // Update responses
    const updatedResponses = {
      ...interviewState.responses,
      [currentQuestion.field]: userMessage
    };

    onStateUpdate({ responses: updatedResponses });

    await showTypingIndicator();

    // Initialize combined message variable
    let combinedMessage = "";

    // Use AI-powered response generation with calculation display
    try {
      if (interviewState.id) {
        const response = await fetch(`/api/interviews/${interviewState.id}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            currentStep: currentStep.id,
            currentQuestion: currentQuestion.text,
            userResponse: userMessage,
            questionId: currentQuestion.id
          })
        });
        
        const aiResponse = await response.json();

        // Start with AI response
        combinedMessage = aiResponse.response || "";
        
        // If AI needs clarification, don't advance to next question
        if (aiResponse.needsClarification) {
          addBotMessage(combinedMessage);
          return;
        }

        // Add calculations to combined message if available
        if (aiResponse.shouldShowCalculations && interviewState.calculations) {
          const calc = interviewState.calculations;
          let calculationMessage = "";
          
          if (calc?.monthly_time_cost && currentStep.id === 'I') {
            const primaryCost = calc.monthly_time_cost - (calc.additional_people_cost || 0);
            const additionalPeopleText = calc.additional_people_cost && calc.additional_people_cost > 0 
              ? `\n- Additional people: $${calc.additional_people_cost.toFixed(0)}/month` 
              : '';
            
            // Build explanation based on actual calculation values
            const timeExplanation = calc.manual_time_per_task === 1 
              ? `${calc.manual_time_per_task} hour` 
              : `${calc.manual_time_per_task} hours`;
            const frequencyExplanation = calc.task_frequency_per_month === 1 
              ? `${calc.task_frequency_per_month} time` 
              : `${calc.task_frequency_per_month} times`;
            
            calculationMessage = `\n\n💰 **Current Manual Cost**: $${calc.monthly_time_cost.toFixed(0)}/month

**How this was calculated:**
- ${timeExplanation} per task × ${frequencyExplanation} per month × $${calc.primary_employee_hourly_rate}/hour = $${primaryCost.toFixed(0)}/month${additionalPeopleText}

This is what you're spending on manual labor for this process each month.`;
          } else if (calc?.total_monthly_risk_cost && currentStep.id === 'M') {
            const totalCombined = (calc.monthly_time_cost || 0) + calc.total_monthly_risk_cost;
            const errorRate = calc.error_rate_percent || 0;
            const reworkTime = calc.rework_time_per_error || 0;
            const reworkCost = calc.monthly_rework_cost || 0;
            const financialLoss = calc.direct_financial_loss_per_month || 0;
            
            calculationMessage = `\n\n⚠️ **Risk Cost Identified**: $${calc.total_monthly_risk_cost.toFixed(0)}/month

**How this was calculated:**
- Error rate: ~${errorRate}% of tasks need rework
- Rework time: ~${reworkTime} minutes per error  
- Rework cost: $${reworkCost.toFixed(0)}/month
${financialLoss > 0 ? `- Additional financial impact: $${financialLoss.toFixed(0)}/month` : ''}

Combined with your manual costs, you're spending **$${totalCombined.toFixed(0)}/month** total.`;
          } else if (calc?.one_time_investment_cost && currentStep.id === 'P') {
            const devCost = (calc.dev_time_hours || 0) * (calc.dev_hourly_rate || 0);
            const toolingCost = calc.one_time_tooling_costs || 0;
            
            calculationMessage = `\n\n🔧 **Investment Required**: $${calc.one_time_investment_cost.toFixed(0)} one-time

**How this was calculated:**
- Development time: ${calc.dev_time_hours || 0} hours × $${calc.dev_hourly_rate || 0}/hour = $${devCost.toFixed(0)}
${toolingCost > 0 ? `- Additional tools/setup: $${toolingCost.toFixed(0)}` : ''}

This is the upfront cost to build your automation solution.`;
          } else if (calc?.net_monthly_savings && currentStep.id === 'A') {
            const totalManualCost = calc.total_monthly_manual_cost || 0;
            const automationCost = calc.monthly_automation_cost || 0;
            const maintenanceHours = calc.monthly_maintenance_hours || 0;
            const maintenanceCost = maintenanceHours * (calc.dev_hourly_rate || 0);
            const serviceCosts = (calc.monthly_automation_cost || 0) - maintenanceCost;
            
            const roiText = calc.first_year_roi_percent && calc.first_year_roi_percent < 999 
              ? `\nFirst year ROI: **${calc.first_year_roi_percent.toFixed(1)}%**` 
              : calc.first_year_roi_percent === 999 
                ? '\nROI: **Immediate (no upfront costs)**' 
                : '';
            
            calculationMessage = `\n\n🎯 **Projected Savings**: $${calc.net_monthly_savings.toFixed(0)}/month

**How this was calculated:**
- Current total cost: $${totalManualCost.toFixed(0)}/month (manual + risk costs)
- Automation cost: $${automationCost.toFixed(0)}/month
  - Maintenance: ${maintenanceHours}h × $${calc.dev_hourly_rate || 0}/hour = $${maintenanceCost.toFixed(0)}/month
  ${serviceCosts > 0 ? `- Platform/services: $${serviceCosts.toFixed(0)}/month` : ''}
- **Net savings: $${totalManualCost.toFixed(0)} - $${automationCost.toFixed(0)} = $${calc.net_monthly_savings.toFixed(0)}/month**

Annual savings: **$${(calc.net_monthly_savings * 12).toFixed(0)}**
${calc.payback_period_months ? `Payback period: **${calc.payback_period_months.toFixed(1)} months**` : ''}${roiText}`;
          }
          
          if (calculationMessage) {
            combinedMessage += calculationMessage;
          }
        }
      }
    } catch (error) {
      console.error('AI response error:', error);
      // Fallback to standard response if AI fails
      combinedMessage = "Let me continue with the next question.";
    }

    // AI will handle follow-up questions based on response completeness
    setWaitingForFollowUp(false);

    // Move to next question in current step
    if (currentQuestionIndex < currentStep.questions.length - 1) {
      const nextQuestion = currentStep.questions[currentQuestionIndex + 1];
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      
      // Combine with existing message instead of creating new one
      if (combinedMessage) {
        combinedMessage += `\n\n${nextQuestion.text}\n\n*${nextQuestion.example}*`;
      } else {
        combinedMessage = `${nextQuestion.text}\n\n*${nextQuestion.example}*`;
      }
    } else {
      // Move to next step
      const nextStep = getNextStep(interviewState.currentStep);
      
      if (nextStep) {
        setCurrentQuestionIndex(0);
        onStateUpdate({ 
          currentStep: nextStep.id, 
          currentPhase: nextStep.phase 
        });

        const phaseMessage = nextStep.phase !== currentStep.phase 
          ? `Great! Now let's move to **Phase ${nextStep.phase}: ${nextStep.phase === 2 ? 'Define the Solution' : 'Realize the IMPACT'}**.\n\n` 
          : '';

        if (combinedMessage) {
          combinedMessage += `\n\n${phaseMessage}**${nextStep.title}**: ${nextStep.description}\n\n${nextStep.questions[0].text}\n\n*${nextStep.questions[0].example}*`;
        } else {
          combinedMessage = `${phaseMessage}**${nextStep.title}**: ${nextStep.description}\n\n${nextStep.questions[0].text}\n\n*${nextStep.questions[0].example}*`;
        }
      } else {
        // Interview complete - send combined message first if any
        if (combinedMessage) {
          addBotMessage(combinedMessage);
          await showTypingIndicator();
        }
        
        addBotMessage("🎉 Your business case is ready! Check out the results below.");
        onComplete();
        return;
      }
    }

    // Send the combined message (AI response + calculations + next question)
    if (combinedMessage) {
      addBotMessage(combinedMessage);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="h-[600px] flex flex-col">
      {/* Chat Header */}
      <div className="gradient-primary px-6 py-4 wave-bg">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="text-white" size={20} />
          </div>
          <div>
            <h2 className="text-white font-semibold">{BOT_CONFIG.name}</h2>
            <p className="text-white/80 text-sm">{BOT_CONFIG.title}</p>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {interviewState.userIntent && (
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {interviewState.userIntent === 'proposal' ? 'Proposal' : 'Case Study'}
              </Badge>
            )}
            {onReset && (
              <Button
                onClick={onReset}
                variant="ghost"
                size="sm"
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
        {messages.map((message) => (
          <div key={message.id} className={`chat-bubble ${message.type === 'user' ? 'flex justify-end' : 'flex items-start space-x-3'}`}>
            {message.type === 'bot' && (
              <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="text-white" size={16} />
              </div>
            )}
            
            <div className={`max-w-lg ${
              message.type === 'user' 
                ? 'bg-primary text-primary-foreground px-4 py-3 rounded-2xl rounded-tr-md'
                : 'bg-card text-card-foreground rounded-2xl rounded-tl-md px-4 py-3 border border-border'
            }`}>
              {message.type === 'user' ? (
                <p>{message.content}</p>
              ) : (
                <div>
                  <div 
                    className="prose prose-sm max-w-none prose-invert"
                    dangerouslySetInnerHTML={{ 
                      __html: message.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\*(.*?)\*/g, '<em class="text-muted-foreground text-sm">$1</em>')
                        .replace(/\n/g, '<br/>')
                    }}
                  />
                  {(message as any).customContent}
                </div>
              )}
            </div>

            {message.type === 'user' && (
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                <User className="text-muted-foreground" size={16} />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="chat-bubble typing-indicator">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center">
                <Bot className="text-white" size={16} />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-md px-4 py-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-border p-4 flex-shrink-0 bg-background" data-input-area>
        <div className="flex space-x-3">
          <Textarea
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type your answer here... (Enter to send, Shift+Enter for new line)"
            className="flex-1 min-h-[60px] max-h-[120px] resize-none"
            disabled={!interviewState.userIntent}
          />
          <Button 
            onClick={handleSendMessage}
            disabled={!currentInput.trim() || !interviewState.userIntent}
            className="bg-primary hover:bg-primary/90"
          >
            <Send size={16} />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Roy will ask follow-up questions and show calculations as we progress. Press Enter to send, Shift+Enter for new lines.
        </p>
      </div>
    </Card>
  );
}

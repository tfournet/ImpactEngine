import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Send, Calculator, RotateCcw } from "lucide-react";
import type { ChatMessage, UserIntent, InterviewState } from "@/types/interview";
import { IMPACT_STEPS, getNextStep, getStepByID, shouldShowFollowUp, generateFollowUpQuestion } from "@/lib/impact-framework";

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
        "Hi! I'm ROI-bot, your automation business case consultant. I'll guide you through the IMPACT framework to build a compelling case for your automation project.",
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
    // Only auto-scroll if it's the first message or the user just sent a message
    if (messages.length <= 1 || messages[messages.length - 1]?.type === 'user') {
      scrollToBottom();
    }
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

    // Show calculation updates when key data is provided
    const shouldShowCalculations = () => {
      // Show calculations after completing manual cost identification
      if (currentStep.id === 'I' && currentQuestionIndex === currentStep.questions.length - 1) {
        return interviewState.calculations?.monthly_time_cost;
      }
      // Show risk calculations after completing risk assessment
      if (currentStep.id === 'M' && currentQuestionIndex === currentStep.questions.length - 1) {
        return interviewState.calculations?.total_monthly_risk_cost;
      }
      // Show investment calculations
      if (currentStep.id === 'P' && currentQuestionIndex === currentStep.questions.length - 1) {
        return interviewState.calculations?.one_time_investment_cost;
      }
      // Show final calculations
      if (currentStep.id === 'A' && currentQuestionIndex === currentStep.questions.length - 1) {
        return interviewState.calculations?.net_monthly_savings;
      }
      return false;
    };

    if (shouldShowCalculations()) {
      const calc = interviewState.calculations;
      let calculationMessage = "";
      
      if (currentStep.id === 'I' && calc?.monthly_time_cost) {
        const additionalPeopleText = calc.additional_people_cost && calc.additional_people_cost > 0 
          ? `\n- Additional people: $${calc.additional_people_cost.toFixed(0)}/month` 
          : '';
        calculationMessage = `💰 **Current Manual Cost**: $${calc.monthly_time_cost.toFixed(0)}/month
- Primary person time: $${((calc.monthly_time_cost - (calc.additional_people_cost || 0))).toFixed(0)}/month${additionalPeopleText}
        
This is what you're spending on manual labor for this process each month.`;
      } else if (currentStep.id === 'M' && calc?.total_monthly_risk_cost) {
        calculationMessage = `⚠️ **Risk Cost Identified**: $${calc.total_monthly_risk_cost.toFixed(0)}/month
        
Combined with your manual costs, you're spending **$${((calc.monthly_time_cost || 0) + calc.total_monthly_risk_cost).toFixed(0)}/month** total.`;
      } else if (currentStep.id === 'P' && calc?.one_time_investment_cost) {
        calculationMessage = `🔧 **Investment Required**: $${calc.one_time_investment_cost.toFixed(0)} one-time
        
This is the upfront cost to build your automation solution.`;
      } else if (currentStep.id === 'A' && calc?.net_monthly_savings) {
        const roiText = calc.first_year_roi_percent && calc.first_year_roi_percent < 999 
          ? `\nFirst year ROI: **${calc.first_year_roi_percent.toFixed(1)}%**` 
          : calc.first_year_roi_percent === 999 
            ? '\nROI: **Immediate (no upfront costs)**' 
            : '';
        calculationMessage = `🎯 **Projected Savings**: $${calc.net_monthly_savings.toFixed(0)}/month
        
Annual savings: **$${(calc.net_monthly_savings * 12).toFixed(0)}**
${calc.payback_period_months ? `Payback period: **${calc.payback_period_months.toFixed(1)} months**` : ''}${roiText}`;
      }
      
      if (calculationMessage) {
        addBotMessage(calculationMessage);
        await showTypingIndicator();
      }
    }

    // Check if we should ask a follow-up question
    if (shouldShowFollowUp(currentQuestion, userMessage) && !waitingForFollowUp) {
      setWaitingForFollowUp(true);
      const followUpQuestion = generateFollowUpQuestion(currentQuestion, userMessage);
      addBotMessage(followUpQuestion);
      return;
    }

    setWaitingForFollowUp(false);

    // Move to next question in current step
    if (currentQuestionIndex < currentStep.questions.length - 1) {
      const nextQuestion = currentStep.questions[currentQuestionIndex + 1];
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      
      addBotMessage(`${nextQuestion.text}

*${nextQuestion.example}*`);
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
          ? `Great! Now let's move to **Phase ${nextStep.phase}: ${nextStep.phase === 2 ? 'Define the Solution' : 'Realize the IMPACT'}**.

` 
          : '';

        addBotMessage(`${phaseMessage}**${nextStep.title}**: ${nextStep.description}

${nextStep.questions[0].text}

*${nextStep.questions[0].example}*`);
      } else {
        // Interview complete
        addBotMessage("Excellent! We've gathered all the information needed. Let me calculate your IMPACT business case...");
        
        await showTypingIndicator();
        
        addBotMessage("🎉 Your business case is ready! Check out the results below.");
        onComplete();
      }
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
            <h2 className="text-white font-semibold">ROI-bot</h2>
            <p className="text-white/80 text-sm">Your automation business case consultant</p>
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
          <Input
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your answer here..."
            className="flex-1"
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
          I'll ask follow-up questions if your answer suggests complexity
        </p>
      </div>
    </Card>
  );
}

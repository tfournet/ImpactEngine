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
              className="bg-primary hover:bg-primary/90 text-primary-foreground w-full justify-start"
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
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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
    if (!currentInput.trim() || !interviewState.userIntent || isTyping) return;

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

    // Update state immediately with new response
    onStateUpdate({ responses: updatedResponses });

    // Update calculations with sequential processing to prevent race conditions
    let calculationMessage = "";
    let updatedCalculations = {};
    
    // Use atomic state update to prevent concurrent modifications
    const updatePayload = { 
      response: { [currentQuestion.field]: userMessage },
      currentPhase: interviewState.currentPhase,
      currentStep: interviewState.currentStep
    };
    
    try {
      if (interviewState.id) {
        // Wait for any pending operations to complete
        const updateResponse = await fetch(`/api/interviews/${interviewState.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatePayload)
        });
        
        if (!updateResponse.ok) {
          throw new Error(`Update failed: ${updateResponse.status}`);
        }
        
        const updateData = await updateResponse.json();
        updatedCalculations = updateData.calculations || {};
        
        // Atomic state update with latest calculations
        onStateUpdate({ 
          calculations: updatedCalculations
        });
        
        // Show formula explanations if calculations were updated
        if (updateData.formulaExplanations && updateData.formulaExplanations.length > 0) {
          calculationMessage = "\n\n" + updateData.formulaExplanations.join("\n");
        }
      }
    } catch (error) {
      console.error('Error updating calculations:', error);
      // Continue without blocking the conversation flow
    }

    await showTypingIndicator();

    // Initialize combined message variable
    let combinedMessage = "";

    // Use AI-powered response generation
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
        
        // Ensure AI response is brief and doesn't contain questions
        if (combinedMessage.includes('?')) {
          combinedMessage = "Got it.";
        }

        // Add live calculation results if available
        if (calculationMessage) {
          combinedMessage += calculationMessage;
        }
      }
    } catch (error) {
      console.error('AI response error:', error);
      // Fallback to standard response if AI fails, but still show calculations
      combinedMessage = "Got it." + calculationMessage;
    }

    // AI will handle follow-up questions based on response completeness
    setWaitingForFollowUp(false);

    // Send AI response with calculations first (if any)
    if (combinedMessage && combinedMessage.trim() !== "") {
      addBotMessage(combinedMessage);
      await showTypingIndicator();
    }

    // Then send the next question separately
    // Move to next question in current step
    if (currentQuestionIndex < currentStep.questions.length - 1) {
      const nextQuestion = currentStep.questions[currentQuestionIndex + 1];
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      
      addBotMessage(`${nextQuestion.text}\n\n*${nextQuestion.example}*`);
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

        addBotMessage(`${phaseMessage}**${nextStep.title}**: ${nextStep.description}\n\n${nextStep.questions[0].text}\n\n*${nextStep.questions[0].example}*`);
      } else {
        // Interview complete
        addBotMessage("🎉 Your business case is ready! Check out the results below.");
        onComplete();
        return;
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
    <Card className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="gradient-primary px-4 lg:px-6 py-4 wave-bg">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="text-white" size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-white font-semibold">{BOT_CONFIG.name}</h2>
            <p className="text-white/80 text-sm">{BOT_CONFIG.title}</p>
          </div>
          <div className="flex items-center gap-2">
            {interviewState.userIntent && (
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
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
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 min-h-0">
        {messages.map((message) => (
          <div key={message.id} className={`chat-bubble ${message.type === 'user' ? 'flex justify-end' : 'flex items-start space-x-3'}`}>
            {message.type === 'bot' && (
              <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="text-white" size={16} />
              </div>
            )}
            
            <div className={`max-w-xs sm:max-w-sm lg:max-w-lg ${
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
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Roy will ask follow-up questions and show calculations as we progress. Press Enter to send, Shift+Enter for new lines.
          </p>
          {interviewState.calculations?.net_monthly_savings && (
            <div className="text-xs text-primary font-medium">
              Current Savings: {(() => {
                const value = interviewState.calculations.net_monthly_savings;
                const hasDecimals = (value % 1) !== 0;
                if (hasDecimals) {
                  return `$${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}/month`;
                } else {
                  return `$${value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}/month`;
                }
              })()}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Send, CheckCircle2, FileText, MessageSquare } from "lucide-react";
import type { InterviewState } from "@/types/interview";
import { apiRequest } from "@/lib/queryClient";

interface ChatMessage {
  id: string;
  type: 'bot' | 'user';
  content: string;
  timestamp: Date;
}

interface AIReviewInterfaceProps {
  interviewState: InterviewState;
  onStateUpdate: (updates: Partial<InterviewState>) => void;
  onComplete: () => void;
}

export default function AIReviewInterface({ interviewState, onStateUpdate, onComplete }: AIReviewInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [reviewComplete, setReviewComplete] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize AI review only once
  useEffect(() => {
    if (!isInitialized && messages.length === 0 && interviewState.id) {
      setIsInitialized(true);
      initiateAIReview();
    }
  }, [isInitialized, interviewState.id]);

  const addMessage = (content: string, type: 'bot' | 'user') => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const showTypingIndicator = (duration: number = 1500) => {
    setIsTyping(true);
    return new Promise(resolve => {
      setTimeout(() => {
        setIsTyping(false);
        resolve(null);
      }, duration);
    });
  };

  const initiateAIReview = async () => {
    if (!interviewState.id) return;

    await showTypingIndicator();
    
    const automationType = interviewState?.responses?.automationType || 'external';
    const isInternal = automationType === 'internal';
    
    addMessage(
      `I am reviewing ${isInternal ? 'our' : 'your'} business case data and initial calculations. If needed, I will ask a few clarifying questions to ensure we have the most accurate information for ${isInternal ? 'our' : 'your'} report.`,
      'bot'
    );

    // Start AI review process
    try {
      const response = await apiRequest('POST', `/api/interviews/${interviewState.id}/ai-review`);
      
      if (response.questions && response.questions.length > 0) {
        await showTypingIndicator();
        addMessage(response.questions[0], 'bot');
      } else {
        // No questions needed, can proceed to report generation
        await showTypingIndicator();
        addMessage(
          `${isInternal ? 'Our' : 'Your'} business case data looks comprehensive! I have all the information needed to generate ${isInternal ? 'our' : 'your'} professional report. Would you like me to proceed?`,
          'bot'
        );
        setReviewComplete(true);
      }
    } catch (error) {
      console.error('Error starting AI review:', error);
      addMessage(
        `I encountered an issue reviewing ${isInternal ? 'our' : 'your'} data. Let me ask ${isInternal ? 'us' : 'you'} directly: Is there anything about ${isInternal ? 'our' : 'your'} process, costs, or automation solution ${isInternal ? 'we' : 'you'}'d like to clarify or expand on?`,
        'bot'
      );
    }
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim() || isTyping || isGeneratingReport) return;

    const userMessage = currentInput.trim();
    addMessage(userMessage, 'user');
    setCurrentInput("");

    await showTypingIndicator();

    try {
      const response = await apiRequest('POST', `/api/interviews/${interviewState.id}/ai-review`, {
        userResponse: userMessage
      });

      if (response.needsClarification && response.clarificationQuestion) {
        addMessage(response.clarificationQuestion, 'bot');
      } else if (response.nextQuestion) {
        addMessage(response.nextQuestion, 'bot');
      } else {
        // Ask for optional key points
        addMessage(
          "Perfect! I have all the information needed for your business case. Before I generate the report, would you like to share any additional key points, benefits, or strategic details about this automation? This is optional - I can proceed with the current data.",
          'bot'
        );
        setReviewComplete(true);
      }

      // Update interview state with any new responses
      if (response.updatedResponses) {
        onStateUpdate({ responses: { ...interviewState.responses, ...response.updatedResponses } });
      }
      
      // Handle key points storage
      if (reviewComplete && userMessage.trim()) {
        // Store the key points in responses for AI narrative generation
        const keyPoints = userMessage.trim();
        onStateUpdate({ 
          responses: { 
            ...interviewState.responses, 
            keyPoints: keyPoints 
          } 
        });
        addMessage("Thank you! I've noted those key points and will include them in your business case analysis.", 'bot');
      }
    } catch (error) {
      console.error('Error in AI review:', error);
      addMessage(
        "Thank you for that information. Let me know if there's anything else you'd like to clarify about your automation project.",
        'bot'
      );
    }
  };

  const handleGenerateReport = async () => {
    if (!interviewState.id || isGeneratingReport) {
      console.error('No interview ID available or already generating');
      if (!isGeneratingReport) {
        addMessage("Error: No interview session found. Please try starting over.", 'bot');
      }
      return;
    }
    
    setIsGeneratingReport(true);
    
    try {
      // Show generating message
      addMessage("Perfect! I'm now generating your comprehensive business case report. This includes the executive summary, detailed analysis, and financial projections. Please wait while I create your professional narrative...", 'bot');
      
      // Generate the comprehensive narrative with request cancellation
      console.log('Generating narrative for interview:', interviewState.id);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort('Request timeout after 60 seconds');
      }, 60000); // Increased to 60s timeout
      try {
        const narrativeResponse = await fetch(`/api/interviews/${interviewState.id}/narrative`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userIntent: interviewState.userIntent || 'proposal',
            responses: interviewState.responses,
            calculations: interviewState.calculations
          }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!narrativeResponse.ok) {
          throw new Error(`Narrative generation failed: ${narrativeResponse.status}`);
        }
        
        const responseData = await narrativeResponse.json();
        console.log('Narrative generation response:', responseData);
        
        // Atomic state update to prevent race conditions
        const completedState = { 
          isComplete: true,
          currentPhase: 4 as const,
          currentStep: 'complete' as const
        };
        onStateUpdate(completedState);
        
        // Show completion message
        addMessage("Your business case report has been generated successfully! You'll now see the complete analysis with all sections populated.", 'bot');
        
        // Navigate to results with controlled timing
        setTimeout(() => {
          onComplete();
        }, 1000);
        
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        throw fetchError;
      }
      
    } catch (error: any) {
      console.error('Failed to generate report:', error);
      if (error.name === 'AbortError') {
        addMessage("The report generation is taking longer than expected. Please try again or check your connection.", 'bot');
      } else {
        addMessage(`I encountered an error generating your report: ${error.message || 'Unknown error'}. Please try again.`, 'bot');
      }
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <MessageSquare className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">AI Review & Clarification</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Roy will review your business case data and ask clarifying questions to ensure accuracy before generating your final report.
        </p>
        <Badge variant="outline" className="text-sm">
          Phase 3: AI Review & Report Generation
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Chat Interface */}
        <div className="lg:col-span-3">
          <Card className="h-[600px] flex flex-col">
            {/* Chat Header */}
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Roy - Business Case Consultant</CardTitle>
                  <CardDescription>Reviewing your automation business case</CardDescription>
                </div>
                <Badge variant={reviewComplete ? 'default' : 'secondary'} className="ml-auto">
                  {reviewComplete ? 'Review Complete' : 'In Review'}
                </Badge>
              </div>
            </CardHeader>

            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto space-y-4 pb-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : ''}`}>
                  {message.type === 'bot' && (
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  
                  <div className={`max-w-xs sm:max-w-sm lg:max-w-lg ${message.type === 'user' ? 'flex flex-row-reverse gap-3' : ''}`}>
                    {message.type === 'user' && (
                      <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-secondary-foreground" />
                      </div>
                    )}
                    
                    <div className={`p-3 rounded-lg ${
                      message.type === 'user' 
                        ? 'bg-primary text-primary-foreground ml-auto' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      <div className="text-sm break-words">{message.content}</div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-muted p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </CardContent>

            {/* Input Area */}
            <div className="border-t p-4">
              {reviewComplete ? (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Textarea
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Share any additional key points about this automation (optional)..."
                      className="flex-1 min-h-[60px] max-h-[120px] resize-none"
                      disabled={isTyping || isGeneratingReport}
                    />
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!currentInput.trim() || isTyping || isGeneratingReport}
                      className="px-3 shrink-0"
                      variant="outline"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex justify-center">
                    <Button
                      onClick={handleGenerateReport}
                      disabled={isGeneratingReport}
                      size="lg"
                      className="w-full md:w-auto"
                    >
                      {isGeneratingReport ? (
                        <>Generating Report... <div className="ml-2 animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div></>
                      ) : (
                        <>Generate Business Case Report <FileText className="w-4 h-4 ml-2" /></>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Textarea
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your response here... (Enter to send, Shift+Enter for new line)"
                    className="flex-1 min-h-[60px] max-h-[120px] resize-none"
                    disabled={isTyping}
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!currentInput.trim() || isTyping}
                    className="px-3 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Your Data</span>
              </CardTitle>
              <CardDescription>
                Information collected from the form
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {interviewState.calculations?.net_monthly_savings && (
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-sm font-medium text-green-700 dark:text-green-300">Monthly Savings</div>
                    <div className="text-lg font-bold text-green-800 dark:text-green-200">
                      ${Math.round(interviewState.calculations.net_monthly_savings).toLocaleString()}
                    </div>
                  </div>
                  
                  {interviewState.calculations.first_year_roi_percent && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-sm font-medium text-blue-700 dark:text-blue-300">First Year ROI</div>
                      <div className="text-lg font-bold text-blue-800 dark:text-blue-200">
                        {Math.round(interviewState.calculations.first_year_roi_percent)}%
                      </div>
                    </div>
                  )}
                  
                  {interviewState.calculations.payback_period_months && (
                    <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <div className="text-sm font-medium text-orange-700 dark:text-orange-300">Payback Period</div>
                      <div className="text-lg font-bold text-orange-800 dark:text-orange-200">
                        {interviewState.calculations.payback_period_months.toFixed(1)} months
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <div className="space-y-2 text-sm">
                <div className="font-medium">Process:</div>
                <div className="text-muted-foreground text-xs">
                  {(interviewState.processName && interviewState.processName !== "") ? interviewState.processName : 'Not provided'}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="font-medium">Time Per Task:</div>
                <div className="text-muted-foreground text-xs">
                  {interviewState.calculations?.manual_time_per_task ? `${interviewState.calculations.manual_time_per_task} minutes` : 'Not calculated'}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="font-medium">Task Frequency:</div>
                <div className="text-muted-foreground text-xs">
                  {interviewState.calculations?.task_frequency_per_month ? `${interviewState.calculations.task_frequency_per_month} times/month` : 'Not calculated'}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="font-medium">Primary Person:</div>
                <div className="text-muted-foreground text-xs">
                  {(interviewState.responses?.primaryPersonRole || 'Not provided')} - ${(interviewState.responses?.primaryPersonRate || 'Rate not provided')}/hr
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="font-medium">Implementation Cost:</div>
                <div className="text-muted-foreground text-xs">
                  {interviewState.calculations?.one_time_investment_cost ? `$${Math.round(interviewState.calculations.one_time_investment_cost)}` : 'Not calculated'}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="font-medium">Monthly Automation Cost:</div>
                <div className="text-muted-foreground text-xs">
                  {interviewState.calculations?.monthly_automation_cost ? `$${Math.round(interviewState.calculations.monthly_automation_cost)}/month` : 'Not calculated'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
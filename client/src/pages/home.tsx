import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ChatInterface from "@/components/chat-interface";
import FormInterface from "@/components/form-interface";
import AIReviewInterface from "@/components/ai-review-interface";
import LandingInterface from "@/components/landing-interface";
import ProgressSidebar from "@/components/progress-sidebar";
import ResultsSection from "@/components/results-section";
import VersionInfo from "@/components/version-info";
import type { InterviewState, BusinessCaseNarrative } from "@/types/interview";

export default function Home() {
  const { toast } = useToast();
  const [interviewState, setInterviewState] = useState<InterviewState>({
    userIntent: null,
    currentPhase: 1,
    currentStep: 'I',
    responses: {},
    calculations: {},
    isComplete: false
  });
  const [narrative, setNarrative] = useState<BusinessCaseNarrative | null>(null);

  // Create interview mutation
  const createInterviewMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/interviews', data);
    },
    onSuccess: (data) => {
      setInterviewState(prev => ({ ...prev, id: data.id }));
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create interview session",
        variant: "destructive",
      });
    }
  });

  // Update interview mutation
  const updateInterviewMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: any }) => {
      return await apiRequest('PATCH', `/api/interviews/${id}`, updates);
    },
    onSuccess: (data) => {
      setInterviewState(prev => ({
        ...prev,
        calculations: data.calculations || prev.calculations || {},
        processName: data.processName || prev.processName,
        responses: data.responses || prev.responses || {}
      }));
    }
  });

  // Generate narrative mutation
  const generateNarrativeMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('POST', `/api/interviews/${id}/narrative`);
    },
    onSuccess: async (data) => {
      setNarrative(data.narrative);
      
      // Use the data from the narrative response instead of making another fetch
      // to prevent race conditions
      setInterviewState(prev => ({
        ...prev,
        calculations: data.calculations || prev.calculations,
        processName: data.processName || prev.processName,
        responses: data.responses || prev.responses,
        isComplete: true
      }));
    }
  });

  // Create interview when user intent is set
  useEffect(() => {
    if (interviewState.userIntent && !interviewState.id && !createInterviewMutation.isPending) {
      createInterviewMutation.mutate({
        userIntent: interviewState.userIntent,
        currentPhase: interviewState.currentPhase,
        currentStep: interviewState.currentStep,
        responses: interviewState.responses,
        calculations: interviewState.calculations,
        isComplete: 0
      });
    }
  }, [interviewState.userIntent, createInterviewMutation.isPending]);

  const handleStateUpdate = (updates: Partial<InterviewState>) => {
    setInterviewState(prev => {
      const newState = { ...prev, ...updates };
      
      // Batch server updates to prevent race conditions
      if (newState.id && (updates.responses || updates.calculations)) {
        // Prevent multiple concurrent mutations with debouncing
        if (!updateInterviewMutation.isPending) {
          const updatePayload: any = {
            currentPhase: newState.currentPhase,
            currentStep: newState.currentStep
          };
          
          if (updates.responses) {
            updatePayload.response = updates.responses;
          }
          if (updates.calculations) {
            updatePayload.calculations = updates.calculations;
          }
          
          updateInterviewMutation.mutate({
            id: newState.id,
            updates: updatePayload
          });
        }
      }
      
      return newState;
    });
  };

  const handleComplete = () => {
    if (interviewState.id) {
      generateNarrativeMutation.mutate(interviewState.id);
    }
  };

  const handleReset = () => {
    setInterviewState({
      userIntent: null,
      currentPhase: 1,
      currentStep: 'I',
      responses: {},
      calculations: {},
      isComplete: false
    });
    setNarrative(null);
    
    toast({
      title: "Interview Reset",
      description: "Starting fresh interview session",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">IMPACT Framework</h1>
                <p className="text-sm text-muted-foreground">Automation ROI Calculator</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                <a href="https://rewst.io" target="_blank" rel="noopener noreferrer" className="font-medium gradient-text hover:text-primary transition-colors">
                  rewst.io
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Landing page for new users */}
        {!interviewState.userIntent && (
          <LandingInterface
            onStartProposal={() => handleStateUpdate({ userIntent: 'proposal', currentStep: 'form_input' })}
            onStartCaseStudy={() => handleStateUpdate({ userIntent: 'case_study', currentStep: 'form_input' })}
          />
        )}

        {/* Form interface after user intent is selected */}
        {interviewState.userIntent && (!interviewState.currentStep || interviewState.currentStep === 'form_input') && (
          <FormInterface
            interviewState={interviewState}
            onStateUpdate={handleStateUpdate}
            onFormComplete={() => handleStateUpdate({ currentStep: 'ai_review', currentPhase: 3 })}
            onBackToHome={handleReset}
          />
        )}
        
        {interviewState.currentStep === 'ai_review' && (
          <AIReviewInterface
            interviewState={interviewState}
            onStateUpdate={handleStateUpdate}
            onComplete={handleComplete}
          />
        )}
        
        {interviewState.currentStep === 'chat_mode' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-12rem)]">
            {/* Original Chat Interface for legacy support */}
            <div className="lg:col-span-3 h-full">
              <ChatInterface
                interviewState={interviewState}
                onStateUpdate={handleStateUpdate}
                onComplete={handleComplete}
                onReset={handleReset}
              />
            </div>

            {/* Sidebar with Progress and Summary */}
            <div className="lg:col-span-1 h-full overflow-y-auto">
              <ProgressSidebar
                interviewState={interviewState}
                onReset={handleReset}
                narrative={narrative}
              />
            </div>
          </div>
        )}

        {/* Results Section - only show if completed */}
        {interviewState.currentStep === 'complete' && (
          <div className="mt-8">
            <ResultsSection 
              interviewState={interviewState}
              narrative={narrative}
              isLoadingNarrative={generateNarrativeMutation.isPending}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="gradient-text font-bold text-lg">IMPACT</div>
              <span className="text-muted-foreground">|</span>
              <span className="text-muted-foreground">Automation ROI Framework</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                Built for automation professionals
              </div>
              <VersionInfo />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

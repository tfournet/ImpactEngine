import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Calculator, CheckCircle2, AlertCircle, DollarSign } from "lucide-react";
import type { InterviewState, UserIntent } from "@/types/interview";
import { apiRequest } from "@/lib/queryClient";

interface FormInterfaceProps {
  interviewState: InterviewState;
  onStateUpdate: (updates: Partial<InterviewState>) => void;
  onFormComplete: () => void;
}

interface FormData {
  // Process identification
  processDescription: string;
  currentTimePerTask: string;
  taskFrequency: string;
  errorRate: string;
  
  // People costs
  primaryPersonRole: string;
  primaryPersonRate: string;
  additionalPeopleCount: string;
  additionalPeopleRate: string;
  
  // Solution costs
  automationCost: string;
  implementationTime: string;
  maintenanceCost: string;
  
  // Risk assessment
  riskDescription: string;
  riskImpactCost: string;
}

const FORM_SECTIONS = [
  {
    id: 'process',
    title: 'Current Process',
    description: 'Tell us about the manual process you want to automate',
    phase: 1
  },
  {
    id: 'people',
    title: 'People & Costs',
    description: 'Who performs this work and what does it cost?',
    phase: 1
  },
  {
    id: 'solution',
    title: 'Automation Solution',
    description: 'What will the automated solution cost?',
    phase: 2
  },
  {
    id: 'risk',
    title: 'Risk Assessment',
    description: 'What risks does this manual process create?',
    phase: 1
  }
];

export default function FormInterface({ interviewState, onStateUpdate, onFormComplete }: FormInterfaceProps) {
  const [formData, setFormData] = useState<FormData>({
    processDescription: '',
    currentTimePerTask: '',
    taskFrequency: '',
    errorRate: '',
    primaryPersonRole: '',
    primaryPersonRate: '',
    additionalPeopleCount: '',
    additionalPeopleRate: '',
    automationCost: '',
    implementationTime: '',
    maintenanceCost: '',
    riskDescription: '',
    riskImpactCost: ''
  });

  const [calculations, setCalculations] = useState<any>({});
  const [isCalculating, setIsCalculating] = useState(false);
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());

  // Check if a section is complete
  const isSectionComplete = (sectionId: string): boolean => {
    switch (sectionId) {
      case 'process':
        return !!(formData.processDescription && formData.currentTimePerTask && formData.taskFrequency);
      case 'people':
        return !!(formData.primaryPersonRole && formData.primaryPersonRate);
      case 'solution':
        return !!(formData.automationCost);
      case 'risk':
        return !!(formData.riskDescription || formData.riskImpactCost);
      default:
        return false;
    }
  };

  // Update completed sections
  useEffect(() => {
    const newCompleted = new Set<string>();
    FORM_SECTIONS.forEach(section => {
      if (isSectionComplete(section.id)) {
        newCompleted.add(section.id);
      }
    });
    setCompletedSections(newCompleted);
  }, [formData]);

  // Live calculations
  useEffect(() => {
    const performCalculations = async () => {
      if (!interviewState.id) return;
      
      // Only calculate if we have minimum required data
      if (!formData.currentTimePerTask || !formData.taskFrequency || !formData.primaryPersonRate) {
        return;
      }

      setIsCalculating(true);
      
      try {
        const response = await apiRequest(`/api/interviews/${interviewState.id}/calculate`, 'POST', {
          responses: {
            process_description: formData.processDescription,
            current_time_per_task: formData.currentTimePerTask,
            task_frequency: formData.taskFrequency,
            error_rate: formData.errorRate,
            primary_person_role: formData.primaryPersonRole,
            primary_person_rate: formData.primaryPersonRate,
            additional_people_count: formData.additionalPeopleCount,
            additional_people_rate: formData.additionalPeopleRate,
            automation_cost: formData.automationCost,
            implementation_time: formData.implementationTime,
            maintenance_cost: formData.maintenanceCost,
            risk_description: formData.riskDescription,
            risk_impact_cost: formData.riskImpactCost
          }
        });

        setCalculations(response.calculations || {});
        onStateUpdate({ calculations: response.calculations });
      } catch (error) {
        console.error('Calculation error:', error);
      } finally {
        setIsCalculating(false);
      }
    };

    const debounceTimer = setTimeout(performCalculations, 500);
    return () => clearTimeout(debounceTimer);
  }, [formData, interviewState.id]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isFormComplete = () => {
    return completedSections.size >= 3; // Process, People, and Solution are required
  };

  const handleSubmit = async () => {
    if (!isFormComplete()) return;

    // Save all form data to interview
    try {
      await apiRequest(`/api/interviews/${interviewState.id}`, 'PATCH', {
        responses: {
          process_description: formData.processDescription,
          current_time_per_task: formData.currentTimePerTask,
          task_frequency: formData.taskFrequency,
          error_rate: formData.errorRate,
          primary_person_role: formData.primaryPersonRole,
          primary_person_rate: formData.primaryPersonRate,
          additional_people_count: formData.additionalPeopleCount,
          additional_people_rate: formData.additionalPeopleRate,
          automation_cost: formData.automationCost,
          implementation_time: formData.implementationTime,
          maintenance_cost: formData.maintenanceCost,
          risk_description: formData.riskDescription,
          risk_impact_cost: formData.riskImpactCost
        },
        currentStep: 'ai_review',
        currentPhase: 3
      });

      onStateUpdate({
        responses: {
          process_description: formData.processDescription,
          current_time_per_task: formData.currentTimePerTask,
          task_frequency: formData.taskFrequency,
          error_rate: formData.errorRate,
          primary_person_role: formData.primaryPersonRole,
          primary_person_rate: formData.primaryPersonRate,
          additional_people_count: formData.additionalPeopleCount,
          additional_people_rate: formData.additionalPeopleRate,
          automation_cost: formData.automationCost,
          implementation_time: formData.implementationTime,
          maintenance_cost: formData.maintenanceCost,
          risk_description: formData.riskDescription,
          risk_impact_cost: formData.riskImpactCost
        },
        currentStep: 'ai_review',
        currentPhase: 3
      });

      onFormComplete();
    } catch (error) {
      console.error('Error saving form data:', error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <Calculator className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Business Case Builder</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Fill out the form below to build your automation business case. 
          Calculations will update in real-time as you enter information.
        </p>
        <Badge variant={interviewState.userIntent === 'proposal' ? 'default' : 'secondary'} className="text-sm">
          {interviewState.userIntent === 'proposal' ? 'Future Automation Proposal' : 'Completed Automation Case Study'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Sections */}
        <div className="lg:col-span-2 space-y-6">
          {/* Process Section */}
          <Card className="relative">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <span>Current Process</span>
                    {completedSections.has('process') && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                  </CardTitle>
                  <CardDescription>
                    Tell us about the manual process you want to automate
                  </CardDescription>
                </div>
                <Badge variant="outline">Phase 1</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="processDescription">Process Description *</Label>
                <Textarea
                  id="processDescription"
                  placeholder="Describe the current manual process (e.g., 'Processing customer invoices by reviewing PDFs, extracting data, and entering into accounting system')"
                  value={formData.processDescription}
                  onChange={(e) => handleInputChange('processDescription', e.target.value)}
                  className="min-h-[80px]"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currentTimePerTask">Time Per Task *</Label>
                  <Input
                    id="currentTimePerTask"
                    placeholder="e.g., 30 minutes, 1.5 hours"
                    value={formData.currentTimePerTask}
                    onChange={(e) => handleInputChange('currentTimePerTask', e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="taskFrequency">How Often *</Label>
                  <Input
                    id="taskFrequency"
                    placeholder="e.g., 50 times per month, daily"
                    value={formData.taskFrequency}
                    onChange={(e) => handleInputChange('taskFrequency', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="errorRate">Error Rate (optional)</Label>
                <Input
                  id="errorRate"
                  placeholder="e.g., 5%, 1 in 20, occasionally"
                  value={formData.errorRate}
                  onChange={(e) => handleInputChange('errorRate', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* People & Costs Section */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <span>People & Costs</span>
                    {completedSections.has('people') && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                  </CardTitle>
                  <CardDescription>
                    Who performs this work and what does it cost?
                  </CardDescription>
                </div>
                <Badge variant="outline">Phase 1</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryPersonRole">Primary Person Role *</Label>
                  <Input
                    id="primaryPersonRole"
                    placeholder="e.g., Accounts Payable Clerk, Level 2 Tech"
                    value={formData.primaryPersonRole}
                    onChange={(e) => handleInputChange('primaryPersonRole', e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="primaryPersonRate">Hourly Rate *</Label>
                  <Input
                    id="primaryPersonRate"
                    placeholder="e.g., $25/hour, $50000/year"
                    value={formData.primaryPersonRate}
                    onChange={(e) => handleInputChange('primaryPersonRate', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="additionalPeopleCount">Additional People (optional)</Label>
                  <Input
                    id="additionalPeopleCount"
                    placeholder="e.g., 2 people for review"
                    value={formData.additionalPeopleCount}
                    onChange={(e) => handleInputChange('additionalPeopleCount', e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="additionalPeopleRate">Their Hourly Rate</Label>
                  <Input
                    id="additionalPeopleRate"
                    placeholder="e.g., $35/hour"
                    value={formData.additionalPeopleRate}
                    onChange={(e) => handleInputChange('additionalPeopleRate', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Automation Solution Section */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <span>Automation Solution</span>
                    {completedSections.has('solution') && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                  </CardTitle>
                  <CardDescription>
                    What will the automated solution cost?
                  </CardDescription>
                </div>
                <Badge variant="outline">Phase 2</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="automationCost">Monthly Automation Cost *</Label>
                  <Input
                    id="automationCost"
                    placeholder="e.g., $500/month, $6000/year"
                    value={formData.automationCost}
                    onChange={(e) => handleInputChange('automationCost', e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="implementationTime">Implementation Time</Label>
                  <Input
                    id="implementationTime"
                    placeholder="e.g., 2 weeks, 40 hours"
                    value={formData.implementationTime}
                    onChange={(e) => handleInputChange('implementationTime', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maintenanceCost">Ongoing Maintenance Cost</Label>
                <Input
                  id="maintenanceCost"
                  placeholder="e.g., $100/month for updates and support"
                  value={formData.maintenanceCost}
                  onChange={(e) => handleInputChange('maintenanceCost', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Risk Assessment Section */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <span>Risk Assessment</span>
                    {completedSections.has('risk') && (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    )}
                  </CardTitle>
                  <CardDescription>
                    What risks does this manual process create?
                  </CardDescription>
                </div>
                <Badge variant="outline">Phase 1</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="riskDescription">Risk Description</Label>
                <Textarea
                  id="riskDescription"
                  placeholder="Describe potential risks (e.g., 'Manual data entry errors could result in incorrect customer billing')"
                  value={formData.riskDescription}
                  onChange={(e) => handleInputChange('riskDescription', e.target.value)}
                  className="min-h-[60px]"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="riskImpactCost">Potential Cost of Risk</Label>
                <Input
                  id="riskImpactCost"
                  placeholder="e.g., $5000 per incident, $50000 annually"
                  value={formData.riskImpactCost}
                  onChange={(e) => handleInputChange('riskImpactCost', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleSubmit}
              disabled={!isFormComplete()}
              size="lg"
              className="w-full md:w-auto"
            >
              {isFormComplete() ? (
                <>Continue to AI Review <CheckCircle2 className="w-4 h-4 ml-2" /></>
              ) : (
                <>Complete Required Sections <AlertCircle className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </div>
        </div>

        {/* Live Calculations Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5" />
                <span>Live Calculations</span>
              </CardTitle>
              <CardDescription>
                Real-time ROI analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isCalculating && (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  <p className="text-sm text-muted-foreground mt-2">Calculating...</p>
                </div>
              )}
              
              {calculations.net_monthly_savings && (
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-sm font-medium text-green-700 dark:text-green-300">Monthly Savings</div>
                    <div className="text-xl font-bold text-green-800 dark:text-green-200">
                      ${Math.round(calculations.net_monthly_savings).toLocaleString()}
                    </div>
                  </div>
                  
                  {calculations.roi_percentage && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-sm font-medium text-blue-700 dark:text-blue-300">ROI</div>
                      <div className="text-xl font-bold text-blue-800 dark:text-blue-200">
                        {Math.round(calculations.roi_percentage)}%
                      </div>
                    </div>
                  )}
                  
                  {calculations.payback_period && (
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-sm font-medium text-purple-700 dark:text-purple-300">Payback Period</div>
                      <div className="text-lg font-bold text-purple-800 dark:text-purple-200">
                        {calculations.payback_period}
                      </div>
                    </div>
                  )}
                  
                  <Separator />
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Manual Cost:</span>
                      <span>${Math.round(calculations.total_monthly_manual_cost || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Automation Cost:</span>
                      <span>${Math.round(calculations.total_monthly_automation_cost || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}
              
              {!calculations.net_monthly_savings && !isCalculating && (
                <div className="text-center py-8 text-muted-foreground">
                  <Calculator className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">
                    Enter process details, frequency, and rates to see calculations
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Calculator, CheckCircle2, AlertCircle, DollarSign, Plus, X, ArrowLeft } from "lucide-react";
import type { InterviewState, UserIntent } from "@/types/interview";
import { apiRequest } from "@/lib/queryClient";

interface FormInterfaceProps {
  interviewState: InterviewState;
  onStateUpdate: (updates: Partial<InterviewState>) => void;
  onFormComplete: () => void;
  onBackToHome?: () => void;
}

interface AdditionalPerson {
  id: string;
  role: string;
  taskName: string;
  timePerTask: string;
  hourlyRate: string;
}

interface OngoingCost {
  id: string;
  description: string;
  cost: string;
  frequency: string;
}

interface OneTimeCost {
  id: string;
  description: string;
  cost: string;
}

interface ManualRisk {
  id: string;
  description: string;
  frequency: string;
  frequencyUnit: string;
  impactCost: string;
  riskType: string;
}

interface FormData {
  // Automation Type
  automationType: string;
  
  // I - Identify Process
  processDescription: string;
  processSteps: string;
  currentTimePerTask: string;
  currentTimeUnit: string;
  taskFrequency: string;
  primaryPersonRole: string;
  primaryPersonRate: string;
  
  // M - Measure Manual Risk  
  commonErrors: string;
  errorDiscovery: string;
  errorFrequency: string;
  fixingErrors: string;
  errorRecoveryTime: string;
  errorImpact: string;
  
  // P - Project Investment
  implementationTime: string;
  implementationTimeUnit: string;
  implementationRate: string;
  implementationCost: string;
  
  // A - Account for Ongoing Costs
  ongoingCostDescription: string;
  ongoingCost: string;
  ongoingCostFrequency: string;
  maintenanceTimeHours: string;
  
  // C - Calculate Net Savings (computed)
  // T - Track Impact (reporting phase)
}

const IMPACT_SECTIONS = [
  {
    id: 'identify',
    letter: 'I',
    title: 'Identify the Process',
    description: 'Quantify the manual work and primary labor costs',
    phase: 1,
    color: 'bg-blue-500'
  },
  {
    id: 'measure',
    letter: 'M',
    title: 'Measure Manual Risk',
    description: 'Assess errors, rework, and risk costs',
    phase: 1,
    color: 'bg-orange-500'
  },
  {
    id: 'project',
    letter: 'P',
    title: 'Project the Investment',
    description: 'Calculate upfront development and implementation costs',
    phase: 2,
    color: 'bg-purple-500'
  },
  {
    id: 'account',
    letter: 'A',
    title: 'Account for Ongoing Costs',
    description: 'Factor in automation platform and maintenance expenses',
    phase: 2,
    color: 'bg-green-500'
  },
  {
    id: 'calculate',
    letter: 'C',
    title: 'Calculate Net Savings',
    description: 'Live ROI calculations and payback analysis',
    phase: 3,
    color: 'bg-teal-500'
  },
  {
    id: 'track',
    letter: 'T',
    title: 'Track the Impact',
    description: 'Generate professional business case documentation',
    phase: 3,
    color: 'bg-indigo-500'
  }
];

export default function FormInterface({ interviewState, onStateUpdate, onFormComplete, onBackToHome }: FormInterfaceProps) {
  const [formData, setFormData] = useState<FormData>({
    automationType: 'internal',
    processDescription: '',
    processSteps: '',
    currentTimePerTask: '',
    currentTimeUnit: 'hours',
    taskFrequency: '',
    primaryPersonRole: '',
    primaryPersonRate: '',
    commonErrors: '',
    errorDiscovery: '',
    errorFrequency: '',
    fixingErrors: '',
    errorRecoveryTime: '',
    errorImpact: '',
    implementationTime: '',
    implementationTimeUnit: 'hours',
    implementationRate: '',
    implementationCost: '',
    ongoingCostDescription: '',
    ongoingCost: '',
    ongoingCostFrequency: 'monthly',
    maintenanceTimeHours: ''
  });

  const [additionalPeople, setAdditionalPeople] = useState<AdditionalPerson[]>([]);
  const [ongoingCosts, setOngoingCosts] = useState<OngoingCost[]>([]);
  const [oneTimeCosts, setOneTimeCosts] = useState<OneTimeCost[]>([]);
  const [manualRisks, setManualRisks] = useState<ManualRisk[]>([]);
  
  const [calculations, setCalculations] = useState<any>({});
  const [isCalculating, setIsCalculating] = useState(false);
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());

  // Common use case templates with comprehensive field coverage
  const commonUseCases = [
    {
      name: "Client employee offboarding",
      data: {
        processDescription: "Remove departing employee access, transfer files, update security groups, and notify stakeholders",
        processSteps: "1. Disable AD account, 2. Remove from security groups, 3. Transfer/backup files, 4. Update distribution lists, 5. Collect equipment, 6. Document handover",
        currentTimePerTask: "2.5",
        currentTimeUnit: "hours",
        taskFrequency: "8",
        primaryPersonRole: "IT Administrator",
        primaryPersonRate: "65",
        commonErrors: "Missing security group removals, forgotten file transfers, incomplete equipment collection",
        errorDiscovery: "Client reports access issues or missing files after employee departure",
        errorFrequency: "2 out of 10 times",
        fixingErrors: "Re-check all systems, recover files from backups, update missed security groups",
        errorRecoveryTime: "45 minutes",
        errorImpact: "Security vulnerabilities, client dissatisfaction, additional billable hours",
        implementationTime: "25",
        implementationRate: "150",
        ongoingCostDescription: "Automation platform licensing",
        ongoingCost: "50",
        ongoingCostFrequency: "monthly",
        maintenanceTimeHours: "2"
      }
    },
    {
      name: "Client new employee onboarding",
      data: {
        processDescription: "Set up new employee accounts, access permissions, and system access",
        processSteps: "1. Customer calls to request a new account, 2. Create AD account, 3. Assign to groups, 4. Have someone in accounting purchase a license, 5. Apply that license, 6. Set up email, 7. Add contact to PSA, 8. Configure software access, 9. Send welcome email",
        currentTimePerTask: "1",
        currentTimeUnit: "hours",
        taskFrequency: "20",
        primaryPersonRole: "Help Desk Technician",
        primaryPersonRate: "50",
        commonErrors: "Incorrect permissions, missing software licenses, delayed system access",
        errorDiscovery: "New employee cannot access required systems or applications",
        errorFrequency: "1 out of 10 times",
        fixingErrors: "Correct permissions, procure licenses, expedite system access",
        errorRecoveryTime: "1.5 hours",
        errorImpact: "Employee productivity delays, client billing delays, frustrated new hires",
        implementationTime: "20",
        implementationRate: "80",
        ongoingCostDescription: "",
        ongoingCost: "0",
        ongoingCostFrequency: "monthly",
        maintenanceTimeHours: "2"
      }
    },
    {
      name: "Password Reset",
      data: {
        processDescription: "Reset user passwords, verify identity, and provide secure delivery of new credentials",
        processSteps: "1. Verify user identity, 2. Reset password in AD, 3. Generate secure temporary password, 4. Securely communicate to user, 5. Document request",
        currentTimePerTask: "15",
        currentTimeUnit: "minutes",
        taskFrequency: "45",
        primaryPersonRole: "Help Desk Technician",
        primaryPersonRate: "35",
        commonErrors: "Insufficient identity verification, insecure password delivery, documentation gaps",
        errorDiscovery: "Security audit findings or unauthorized access incidents",
        errorFrequency: "1 in every 20 times",
        fixingErrors: "Implement additional verification steps, secure communication channels",
        errorRecoveryTime: "30 minutes",
        errorImpact: "Security risks, compliance violations, potential data breaches",
        implementationTime: "15",
        implementationRate: "125",
        ongoingCostDescription: "Self-service password reset portal",
        ongoingCost: "25",
        ongoingCostFrequency: "monthly",
        maintenanceTimeHours: "1"
      }
    },
    {
      name: "Ticket Categorization & Prioritization",
      data: {
        processDescription: "Review incoming tickets, categorize by type and urgency, assign priority levels and route to appropriate teams",
        processSteps: "1. Read ticket content, 2. Categorize issue type, 3. Assess business impact, 4. Set priority level, 5. Route to correct team, 6. Update client",
        currentTimePerTask: "8",
        currentTimeUnit: "minutes",
        taskFrequency: "280",
        primaryPersonRole: "Help Desk Coordinator",
        primaryPersonRate: "45",
        commonErrors: "Miscategorization, incorrect priority assignment, routing to wrong team",
        errorDiscovery: "Client complaints about response times or wrong team assignments",
        errorFrequency: "1 in every 15 times",
        fixingErrors: "Re-route tickets, adjust priorities, communicate with clients",
        errorRecoveryTime: "20 minutes",
        errorImpact: "Delayed resolutions, client frustration, SLA violations",
        implementationTime: "20",
        implementationRate: "135",
        ongoingCostDescription: "AI ticket analysis service",
        ongoingCost: "40",
        ongoingCostFrequency: "monthly",
        maintenanceTimeHours: "2"
      }
    }
  ];

  // Dynamic list management functions
  const addPerson = () => {
    const newPerson: AdditionalPerson = {
      id: Math.random().toString(36).substr(2, 9),
      role: '',
      taskName: '',
      timePerTask: '',
      hourlyRate: ''
    };
    setAdditionalPeople(prev => [...prev, newPerson]);
  };

  const removePerson = (id: string) => {
    setAdditionalPeople(prev => prev.filter(p => p.id !== id));
  };

  const updatePerson = (id: string, field: keyof Omit<AdditionalPerson, 'id'>, value: string) => {
    setAdditionalPeople(prev => prev.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const addOngoingCost = () => {
    const newCost: OngoingCost = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      cost: '',
      frequency: 'monthly'
    };
    setOngoingCosts(prev => [...prev, newCost]);
  };

  const removeOngoingCost = (id: string) => {
    setOngoingCosts(prev => prev.filter(c => c.id !== id));
  };

  const updateOngoingCost = (id: string, field: keyof Omit<OngoingCost, 'id'>, value: string) => {
    setOngoingCosts(prev => prev.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const addOneTimeCost = () => {
    const newCost: OneTimeCost = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      cost: ''
    };
    setOneTimeCosts(prev => [...prev, newCost]);
  };

  const removeOneTimeCost = (id: string) => {
    setOneTimeCosts(prev => prev.filter(c => c.id !== id));
  };

  const updateOneTimeCost = (id: string, field: keyof Omit<OneTimeCost, 'id'>, value: string) => {
    setOneTimeCosts(prev => prev.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const addManualRisk = () => {
    const newRisk: ManualRisk = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      frequency: '',
      frequencyUnit: 'monthly',
      impactCost: '',
      riskType: 'operational'
    };
    setManualRisks(prev => [...prev, newRisk]);
  };

  const removeManualRisk = (id: string) => {
    setManualRisks(prev => prev.filter(r => r.id !== id));
  };

  const updateManualRisk = (id: string, field: keyof Omit<ManualRisk, 'id'>, value: string) => {
    setManualRisks(prev => prev.map(r => 
      r.id === id ? { ...r, [field]: value } : r
    ));
  };

  // Check if a section is complete
  const isSectionComplete = (sectionId: string): boolean => {
    switch (sectionId) {
      case 'identify':
        return !!(formData.processDescription && formData.currentTimePerTask && formData.taskFrequency && formData.primaryPersonRole && formData.primaryPersonRate);
      case 'measure':
        return !!(formData.commonErrors && formData.errorFrequency);
      case 'project':
        return !!(formData.implementationTime && formData.implementationRate);
      case 'account':
        return !!(formData.ongoingCost && formData.ongoingCostFrequency);
      default:
        return false;
    }
  };

  // Update completed sections
  useEffect(() => {
    const newCompleted = new Set<string>();
    IMPACT_SECTIONS.forEach(section => {
      if (isSectionComplete(section.id)) {
        newCompleted.add(section.id);
      }
    });
    setCompletedSections(newCompleted);
  }, [formData, additionalPeople, ongoingCosts, oneTimeCosts, manualRisks]);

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
        const response = await apiRequest('POST', `/api/interviews/${interviewState.id}/calculate`, {
          responses: {
            ...formData,
            implementationTime: formData.implementationTime,
            implementationTimeUnit: formData.implementationTimeUnit,
            implementationRate: formData.implementationRate,
            ongoingCost: formData.ongoingCost,
            ongoingCostFrequency: formData.ongoingCostFrequency,
            maintenanceTimeHours: formData.maintenanceTimeHours,
            additionalPeople: additionalPeople,
            ongoingCosts: ongoingCosts,
            oneTimeCosts: oneTimeCosts,
            manualRisks: manualRisks
          }
        });

        setCalculations(response.calculations || {});
        onStateUpdate({ 
          calculations: response.calculations,
          processName: response.processName,
          responses: { ...formData, additionalPeople, ongoingCosts, oneTimeCosts, manualRisks }
        });
      } catch (error) {
        console.error('Calculation error:', error);
      } finally {
        setIsCalculating(false);
      }
    };

    const debounceTimer = setTimeout(performCalculations, 500);
    return () => clearTimeout(debounceTimer);
  }, [formData, additionalPeople, ongoingCosts, oneTimeCosts, manualRisks, interviewState.id]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const fillCommonUseCase = (useCase: typeof commonUseCases[0]) => {
    setFormData(prev => ({ ...prev, ...useCase.data }));
    
    // Add additional people for new employee onboarding
    if (useCase.name === "Client new employee onboarding") {
      const accountManager: AdditionalPerson = {
        id: Math.random().toString(36).substr(2, 9),
        role: "Account Manager",
        taskName: "Purchase licenses",
        timePerTask: "10 minutes",
        hourlyRate: "80"
      };
      setAdditionalPeople([accountManager]);
    } else {
      setAdditionalPeople([]);
    }
    
    // Clear other dynamic lists for clean start
    setOngoingCosts([]);
    setOneTimeCosts([]);
    setManualRisks([]);
  };

  const isFormComplete = () => {
    return completedSections.has('identify') && completedSections.has('account');
  };

  const handleFormSubmit = () => {
    if (isFormComplete()) {
      onFormComplete();
    }
  };

  const renderIdentifySection = () => (
    <Card className="border-2 border-blue-200 dark:border-blue-800">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold`}>
            I
          </div>
          <div>
            <CardTitle>Identify the Process</CardTitle>
            <CardDescription>Quantify the manual work and primary labor costs</CardDescription>
          </div>
          {completedSections.has('identify') && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="processDescription">What manual process do you want to automate?</Label>
          <Textarea
            id="processDescription"
            placeholder="e.g., Monthly invoice processing, user onboarding, ticket triage..."
            value={formData.processDescription}
            onChange={(e) => handleInputChange('processDescription', e.target.value)}
            className="mt-1"
          />
        </div>
        
        <div>
          <Label htmlFor="processSteps">Describe the main steps of this manual process</Label>
          <Textarea
            id="processSteps"
            placeholder="e.g., 1. Collect timesheets, 2. Review billable hours, 3. Generate invoices, 4. Send to clients..."
            value={formData.processSteps}
            onChange={(e) => handleInputChange('processSteps', e.target.value)}
            className="mt-1"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="currentTimePerTask">Time per task</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="currentTimePerTask"
                placeholder="e.g., 45, 2.5"
                value={formData.currentTimePerTask}
                onChange={(e) => handleInputChange('currentTimePerTask', e.target.value)}
                className="flex-1"
              />
              <select
                value={formData.currentTimeUnit || 'hours'}
                onChange={(e) => handleInputChange('currentTimeUnit', e.target.value)}
                className="px-3 py-2 border rounded-md bg-background"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
              </select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="taskFrequency">How often per month?</Label>
            <Input
              id="taskFrequency"
              placeholder="e.g., 25 times, weekly, daily"
              value={formData.taskFrequency}
              onChange={(e) => handleInputChange('taskFrequency', e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="primaryPersonRole">Primary person role</Label>
            <Input
              id="primaryPersonRole"
              placeholder="e.g., Billing Coordinator, Technician"
              value={formData.primaryPersonRole}
              onChange={(e) => handleInputChange('primaryPersonRole', e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="primaryPersonRate">Their hourly rate</Label>
            <Input
              id="primaryPersonRate"
              placeholder="e.g., $28/hour, $45"
              value={formData.primaryPersonRate}
              onChange={(e) => handleInputChange('primaryPersonRate', e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Additional People Involved</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPerson}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Person
            </Button>
          </div>
          
          <div className="space-y-3">
            {additionalPeople.map((person) => (
              <div key={person.id} className="p-4 border rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Role</Label>
                    <Input
                      placeholder="e.g., Manager"
                      value={person.role}
                      onChange={(e) => updatePerson(person.id, 'role', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Task they do</Label>
                    <Input
                      placeholder="e.g., Review tickets"
                      value={person.taskName}
                      onChange={(e) => updatePerson(person.id, 'taskName', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Time per task</Label>
                    <Input
                      placeholder="e.g., 30 minutes"
                      value={person.timePerTask}
                      onChange={(e) => updatePerson(person.id, 'timePerTask', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Hourly rate</Label>
                    <Input
                      placeholder="e.g., $45/hour"
                      value={person.hourlyRate}
                      onChange={(e) => updatePerson(person.id, 'hourlyRate', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removePerson(person.id)}
                      className="w-full flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Live Calculations for I section */}
        {(formData.currentTimePerTask && formData.taskFrequency && formData.primaryPersonRate) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Live Calculation:</div>
            <div className="text-lg font-semibold text-foreground">
              Monthly Manual Cost: ${calculations.monthly_time_cost ? Math.round(calculations.monthly_time_cost).toLocaleString() : 'Calculating...'}
            </div>
            {calculations.additional_people_cost && (
              <div className="text-lg font-semibold text-foreground">
                Additional People Cost: ${Math.round(calculations.additional_people_cost).toLocaleString()}
              </div>
            )}
            {calculations.monthly_time_cost && (
              <div className="text-xs text-muted-foreground mt-1">
                {formData.taskFrequency} tasks/month × {formData.currentTimePerTask} × ${formData.primaryPersonRate}/hour
                {additionalPeople.length > 0 && ' + additional people costs'}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderMeasureSection = () => (
    <Card className="border-2 border-orange-200 dark:border-orange-800">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold`}>
            M
          </div>
          <div>
            <CardTitle>Measure Manual Risk</CardTitle>
            <CardDescription>Explore the types of errors that occur and their impact</CardDescription>
          </div>
          {completedSections.has('measure') && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="commonErrors">What kinds of mistakes or errors typically happen when this process is done manually?</Label>
          <Textarea
            id="commonErrors"
            placeholder="e.g., Wrong permissions assigned, Typos in email addresses, Forgetting to add to security groups, Missing steps in checklist"
            value={formData.commonErrors}
            onChange={(e) => handleInputChange('commonErrors', e.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="errorDiscovery">How do you usually find out when these errors have occurred?</Label>
          <Textarea
            id="errorDiscovery"
            placeholder="e.g., User calls saying they can't access something, Monthly audit reveals discrepancies, Client complains about billing issues"
            value={formData.errorDiscovery}
            onChange={(e) => handleInputChange('errorDiscovery', e.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="errorFrequency">Thinking about the last few months, how often do these types of errors happen?</Label>
          <Input
            id="errorFrequency"
            placeholder="e.g., About 1 in every 10 times, Maybe 20% of the time, Rarely, but when they do it's a big problem"
            value={formData.errorFrequency}
            onChange={(e) => handleInputChange('errorFrequency', e.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="fixingErrors">When an error is discovered, what does it typically take to fix it?</Label>
          <Textarea
            id="fixingErrors"
            placeholder="e.g., Quick 5-minute fix, Usually takes an hour to research and correct, Sometimes requires calling the client and explaining"
            value={formData.fixingErrors}
            onChange={(e) => handleInputChange('fixingErrors', e.target.value)}
            className="mt-1"
          />
        </div>



        <div>
          <Label htmlFor="errorImpact">Beyond the time to fix errors, what other impacts do these mistakes have?</Label>
          <Textarea
            id="errorImpact"
            placeholder="e.g., Upset clients, Lost billable time, Security concerns, Team has to work overtime, Lost revenue opportunities"
            value={formData.errorImpact}
            onChange={(e) => handleInputChange('errorImpact', e.target.value)}
            className="mt-1"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Additional Specific Risks (Optional)</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addManualRisk}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Risk
            </Button>
          </div>
          
          <div className="space-y-3">
            {manualRisks.map((risk) => {
              const isTangibleRisk = ['operational', 'missed_revenue', 'financial'].includes(risk.riskType);
              
              return (
                <div key={risk.id} className="p-4 border rounded-lg">
                  <div className="space-y-3">
                    {/* First row: Risk Type and Description */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs font-medium text-muted-foreground">Risk Type</Label>
                        <select
                          value={risk.riskType}
                          onChange={(e) => updateManualRisk(risk.id, 'riskType', e.target.value)}
                          className="mt-1 w-full px-3 py-2 border rounded-md bg-background text-sm"
                        >
                          <option value="operational">Operational</option>
                          <option value="missed_revenue">Missed Revenue</option>
                          <option value="financial">Financial Loss</option>
                          <option value="compliance">Compliance</option>
                          <option value="security">Security</option>
                          <option value="reputation">Reputation</option>
                          <option value="client_satisfaction">Client Satisfaction</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      
                      <div className="md:col-span-2">
                        <Label className="text-xs font-medium text-muted-foreground">Description</Label>
                        <Input
                          placeholder={isTangibleRisk ? "e.g., Server downtime causing lost billable hours" : "e.g., Client trust damage from security incident"}
                          value={risk.description}
                          onChange={(e) => updateManualRisk(risk.id, 'description', e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    
                    {/* Second row: Conditional fields for tangible risks + Remove button */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {isTangibleRisk ? (
                        <>
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground">Frequency</Label>
                            <Input
                              placeholder="e.g., 2, 0.5"
                              value={risk.frequency}
                              onChange={(e) => updateManualRisk(risk.id, 'frequency', e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground">Per</Label>
                            <select
                              value={risk.frequencyUnit}
                              onChange={(e) => updateManualRisk(risk.id, 'frequencyUnit', e.target.value)}
                              className="mt-1 w-full px-3 py-2 border rounded-md bg-background text-sm"
                            >
                              <option value="monthly">Month</option>
                              <option value="quarterly">Quarter</option>
                              <option value="annually">Year</option>
                            </select>
                          </div>
                          
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground">Impact ($)</Label>
                            <Input
                              placeholder="e.g., 5000"
                              value={risk.impactCost}
                              onChange={(e) => updateManualRisk(risk.id, 'impactCost', e.target.value)}
                              className="mt-1"
                            />
                          </div>
                        </>
                      ) : (
                        <div className="md:col-span-3"></div>
                      )}
                      
                      {/* Remove Button */}
                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeManualRisk(risk.id)}
                          className="w-full flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Live Calculations for M section */}
        {(formData.errorFrequency && formData.fixingErrors && formData.primaryPersonRate) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Live Calculation:</div>
            <div className="text-lg font-semibold text-foreground">
              Monthly Risk Cost: ${calculations.total_monthly_risk_cost ? Math.round(calculations.total_monthly_risk_cost).toLocaleString() : 'Calculating...'}
            </div>
            {calculations.total_monthly_risk_cost && (
              <div className="text-xs text-muted-foreground mt-1">
                Error rate: {formData.errorFrequency} | Recovery time: {formData.errorRecoveryTime || formData.fixingErrors}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderProjectSection = () => (
    <Card className="border-2 border-purple-200 dark:border-purple-800">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold`}>
            P
          </div>
          <div>
            <CardTitle>Project the Investment</CardTitle>
            <CardDescription>Calculate upfront development and implementation costs</CardDescription>
          </div>
          {completedSections.has('project') && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="implementationTime">Development time (hours)</Label>
            <Input
              id="implementationTime"
              placeholder="e.g., 40, 120"
              value={formData.implementationTime}
              onChange={(e) => handleInputChange('implementationTime', e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="implementationRate">Developer hourly rate</Label>
            <Input
              id="implementationRate"
              placeholder="e.g., $150, $200"
              value={formData.implementationRate}
              onChange={(e) => handleInputChange('implementationRate', e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Additional One-Time Costs</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOneTimeCost}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Cost
            </Button>
          </div>
          
          <div className="space-y-2">
            {oneTimeCosts.map((cost) => (
              <div key={cost.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 p-3 border rounded-lg">
                <Input
                  placeholder="Description (e.g., Training, Setup)"
                  value={cost.description}
                  onChange={(e) => updateOneTimeCost(cost.id, 'description', e.target.value)}
                />
                <Input
                  placeholder="Cost amount"
                  value={cost.cost}
                  onChange={(e) => updateOneTimeCost(cost.id, 'cost', e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeOneTimeCost(cost.id)}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Live Calculations for P section */}
        {(formData.implementationTime && formData.implementationRate) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Live Calculation:</div>
            <div className="text-lg font-semibold text-foreground">
              Investment Cost: {calculations.one_time_investment_cost ? `$${Math.round(calculations.one_time_investment_cost).toLocaleString()}` : '$Calculating...'}
            </div>
            {formData.implementationTime && formData.implementationRate && (
              <div className="text-xs text-muted-foreground mt-1">
                {formData.implementationTime} hours × ${formData.implementationRate}/hour 
                {oneTimeCosts.length > 0 && ' + additional one-time costs'}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderAccountSection = () => (
    <Card className="border-2 border-green-200 dark:border-green-800">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold`}>
            A
          </div>
          <div>
            <CardTitle>Account for Ongoing Costs</CardTitle>
            <CardDescription>Factor in automation platform and maintenance expenses</CardDescription>
          </div>
          {completedSections.has('account') && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="ongoingCostDescription">Ongoing cost description <span className="text-muted-foreground">(optional)</span></Label>
            <Input
              id="ongoingCostDescription"
              placeholder="e.g., Platform licensing (leave blank if none)"
              value={formData.ongoingCostDescription}
              onChange={(e) => handleInputChange('ongoingCostDescription', e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="ongoingCost">Cost amount <span className="text-muted-foreground">(optional)</span></Label>
            <Input
              id="ongoingCost"
              placeholder="e.g., $750, $50 (leave blank if none)"
              value={formData.ongoingCost}
              onChange={(e) => handleInputChange('ongoingCost', e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="ongoingCostFrequency">Per timeframe</Label>
            <select
              id="ongoingCostFrequency"
              value={formData.ongoingCostFrequency}
              onChange={(e) => handleInputChange('ongoingCostFrequency', e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded-md bg-background"
            >
              <option value="monthly">Per month</option>
              <option value="annually">Per year</option>
            </select>
          </div>
        </div>

        <div>
          <Label htmlFor="maintenanceTimeHours">Maintenance time (hours per month)</Label>
          <Input
            id="maintenanceTimeHours"
            placeholder="e.g., 4 hours, 0.5"
            value={formData.maintenanceTimeHours}
            onChange={(e) => handleInputChange('maintenanceTimeHours', e.target.value)}
            className="mt-1"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Additional Ongoing Costs</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOngoingCost}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Cost
            </Button>
          </div>
          
          <div className="space-y-2">
            {ongoingCosts.map((cost) => (
              <div key={cost.id} className="grid grid-cols-1 md:grid-cols-4 gap-2 p-3 border rounded-lg">
                <Input
                  placeholder="Description"
                  value={cost.description}
                  onChange={(e) => updateOngoingCost(cost.id, 'description', e.target.value)}
                />
                <Input
                  placeholder="Cost amount"
                  value={cost.cost}
                  onChange={(e) => updateOngoingCost(cost.id, 'cost', e.target.value)}
                />
                <select
                  value={cost.frequency}
                  onChange={(e) => updateOngoingCost(cost.id, 'frequency', e.target.value)}
                  className="px-3 py-2 border rounded-md bg-background"
                >
                  <option value="monthly">Per month</option>
                  <option value="annually">Per year</option>
                </select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeOngoingCost(cost.id)}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Live Calculations for A section */}
        {(formData.ongoingCost || formData.maintenanceTimeHours) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Live Calculation:</div>
            <div className="text-lg font-semibold text-foreground">
              Monthly Automation Cost: ${calculations.monthly_automation_cost ? Math.round(calculations.monthly_automation_cost).toLocaleString() : 'Calculating...'}
            </div>
            {(formData.ongoingCost || formData.maintenanceTimeHours) && (
              <div className="text-xs text-muted-foreground mt-1">
                {formData.ongoingCost && `Platform: $${formData.ongoingCost} ${formData.ongoingCostFrequency || 'monthly'}`}
                {formData.ongoingCost && formData.maintenanceTimeHours && ' + '}
                {formData.maintenanceTimeHours && formData.primaryPersonRate && `Maintenance: ${formData.maintenanceTimeHours}h × $${formData.primaryPersonRate}/h`}
                {ongoingCosts.length > 0 && ' + additional costs'}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderCalculationsSection = () => (
    <Card className="border-2 border-cyan-200 dark:border-cyan-800">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center text-white font-bold`}>
            C
          </div>
          <div>
            <CardTitle>Live ROI Calculations</CardTitle>
            <CardDescription>Real-time financial impact analysis</CardDescription>
          </div>
          <Calculator className="w-5 h-5 text-cyan-500 ml-auto" />
        </div>
      </CardHeader>
      <CardContent>
        {isCalculating ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            Calculating...
          </div>
        ) : calculations.net_monthly_savings ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                ${Math.round(calculations.net_monthly_savings || 0).toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Monthly Savings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                ${Math.round(calculations.annual_savings || 0).toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Annual Savings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(calculations.first_year_roi_percent || 0)}%
              </div>
              <div className="text-sm text-muted-foreground">First Year ROI</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {calculations.payback_period_months ? (calculations.payback_period_months).toFixed(1) + ' mo' : 'Immediate'}
              </div>
              <div className="text-sm text-muted-foreground">Payback Period</div>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            We'll calculate the complete ROI analysis with your advisor during the next phase
          </div>
        )}
        
        {/* Live Calculations for C section */}
        {(calculations.monthly_time_cost && calculations.monthly_automation_cost) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Live Calculation Summary:</div>
            <div className="text-lg font-semibold text-foreground">
              Total Monthly Manual Cost: ${(calculations.monthly_time_cost + (calculations.total_monthly_risk_cost || 0))} 
            </div>
            <div className="text-lg font-semibold text-foreground">
              Total Monthly Automation Cost: ${calculations.monthly_automation_cost}
            </div>
            <div className="text-lg font-semibold text-green-600">
              Net Savings: ${calculations.net_monthly_savings ? Math.round(calculations.net_monthly_savings).toLocaleString() : 'Calculating...'}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderTSection = () => (
    <Card className="border-2 border-teal-200 dark:border-teal-800">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white font-bold`}>
            T
          </div>
          <div>
            <CardTitle>Transform with Action Plan</CardTitle>
            <CardDescription>Generate comprehensive business case and implementation roadmap</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-center text-muted-foreground py-8">
          Complete the sections above to unlock your transformation action plan and detailed business case report
        </div>
        
        {/* Live Calculations for T section */}
        {(calculations.net_monthly_savings && calculations.first_year_roi_percent) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium text-muted-foreground mb-2">Final Business Case Metrics:</div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-lg font-semibold text-foreground">
                  ${Math.round(calculations.annual_savings || 0).toLocaleString()}/year
                </div>
                <div className="text-xs text-muted-foreground">Annual Savings</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-foreground">
                  {Math.round(calculations.first_year_roi_percent)}% ROI
                </div>
                <div className="text-xs text-muted-foreground">Return on Investment</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Back Button */}
      {onBackToHome && (
        <div className="mb-6">
          <Button
            onClick={onBackToHome}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </div>
      )}
      
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">IMPACT Framework Business Case Builder</h1>
        <p className="text-muted-foreground mb-4">
          Complete the sections below to build your automation business case with live ROI calculations
        </p>
        
        {/* Automation Type Selection - Prominent Teal Design */}
        <div className="bg-teal-50 dark:bg-teal-900/20 border-2 border-teal-300 dark:border-teal-600 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-center gap-6">
            <Label className="text-lg font-semibold text-teal-700 dark:text-teal-300">
              Automation Type:
            </Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-3 cursor-pointer bg-white dark:bg-slate-800 px-4 py-2 rounded-lg border-2 border-teal-200 dark:border-teal-700 hover:border-teal-400 dark:hover:border-teal-500 transition-colors">
                <input
                  type="radio"
                  name="automationType"
                  value="internal"
                  checked={formData.automationType === 'internal'}
                  onChange={(e) => setFormData(prev => ({ ...prev, automationType: e.target.value }))}
                  className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                />
                <span className="font-medium text-teal-700 dark:text-teal-300">Internal (our own processes)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer bg-white dark:bg-slate-800 px-4 py-2 rounded-lg border-2 border-teal-200 dark:border-teal-700 hover:border-teal-400 dark:hover:border-teal-500 transition-colors">
                <input
                  type="radio"
                  name="automationType"
                  value="external"
                  checked={formData.automationType === 'external'}
                  onChange={(e) => setFormData(prev => ({ ...prev, automationType: e.target.value }))}
                  className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                />
                <span className="font-medium text-teal-700 dark:text-teal-300">External (client proposal)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Auto-fill dropdown - single line with text and dropdown */}
        <div className="flex items-center justify-center gap-3">
          <Label className="text-sm font-medium text-teal-600 dark:text-teal-400 whitespace-nowrap">
            Want to start with a common automation use case?
          </Label>
          <select
            onChange={(e) => {
              if (e.target.value) {
                const useCase = commonUseCases.find(uc => uc.name === e.target.value);
                if (useCase) fillCommonUseCase(useCase);
                e.target.value = '';
              }
            }}
            className="px-4 py-2 border-2 border-teal-300 dark:border-teal-600 rounded-lg bg-teal-600 dark:bg-teal-700 text-white text-sm min-w-48 hover:bg-teal-500 dark:hover:bg-teal-600 transition-colors"
          >
            <option value="">Choose...</option>
            {commonUseCases.map(useCase => (
              <option key={useCase.name} value={useCase.name}>
                {useCase.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {renderIdentifySection()}
      {renderMeasureSection()}
      {renderProjectSection()}
      {renderAccountSection()}
      {renderCalculationsSection()}
      {renderTSection()}

      <div className="flex justify-center pt-6">
        <Button
          onClick={handleFormSubmit}
          disabled={!isFormComplete()}
          size="lg"
          className="bg-teal-600 hover:bg-teal-700"
        >
          {isFormComplete() ? (
            <>
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Continue to AI Review
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 mr-2" />
              Complete Required Sections
            </>
          )}
        </Button>
      </div>

      <div className="text-center text-sm text-muted-foreground">
        Required: Process identification and ongoing costs • Optional: Additional people, risks, and one-time costs
      </div>
    </div>
  );
}
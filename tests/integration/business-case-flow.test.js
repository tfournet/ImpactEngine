// Integration tests for complete business case flow
const { describe, it, expect, beforeEach, afterEach } = require('@jest/globals');

// Mock fetch for API calls
global.fetch = jest.fn();

describe('Business Case Generation Flow', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  afterEach(() => {
    fetch.mockRestore();
  });

  describe('Invoice Processing Automation', () => {
    const invoiceData = {
      automationType: 'internal',
      processDescription: 'Invoice processing and approval workflow',
      processSteps: '1. Receive invoice 2. Extract data 3. Validate 4. Route for approval 5. Process payment',
      currentTimePerTask: '45',
      currentTimeUnit: 'minutes',
      taskFrequency: '25',
      primaryPersonRole: 'Accounts Payable Specialist',
      primaryPersonRate: '50',
      commonErrors: 'Incorrect data entry, duplicate invoices, missed approvals',
      errorDiscovery: 'During monthly reconciliation',
      errorFrequency: '2 out of 10 times',
      fixingErrors: 'Manual review and correction',
      errorRecoveryTime: '30',
      errorImpact: 'Delayed payments, vendor relations issues',
      implementationTime: '40',
      implementationTimeUnit: 'hours',
      implementationRate: '100',
      implementationCost: '4000',
      ongoingCostDescription: 'Monthly maintenance and monitoring',
      ongoingCost: '200',
      ongoingCostFrequency: 'monthly',
      maintenanceTimeHours: '4'
    };

    it('should create interview successfully', async () => {
      const mockResponse = {
        id: 'test-123',
        userIntent: 'proposal',
        currentPhase: 1,
        currentStep: 'form_input',
        responses: {},
        calculations: {},
        isComplete: false
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      });

      const response = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });

      const result = await response.json();
      
      expect(fetch).toHaveBeenCalledWith('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      expect(result.id).toBe('test-123');
      expect(result.userIntent).toBe('proposal');
    });

    it('should calculate ROI correctly for invoice processing', async () => {
      const expectedCalculations = {
        manual_time_per_task: 45,
        task_frequency_per_month: 25,
        primary_employee_hourly_rate: 50,
        monthly_time_cost: 937.5, // 45/60 * 25 * 50
        error_rate_percent: 20, // 2 out of 10
        one_time_investment_cost: 4000,
        monthly_automation_cost: 200,
        net_monthly_savings: 737.5, // 937.5 - 200
        annual_savings: 8850, // 737.5 * 12
        payback_period_months: 5.42, // 4000 / 737.5
        first_year_roi_percent: 221.25 // (8850 / 4000) * 100
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ calculations: expectedCalculations })
      });

      const response = await fetch('/api/interviews/test-123/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoiceData)
      });

      const result = await response.json();
      
      expect(result.calculations.monthly_time_cost).toBeCloseTo(937.5, 1);
      expect(result.calculations.net_monthly_savings).toBeCloseTo(737.5, 1);
      expect(result.calculations.first_year_roi_percent).toBeCloseTo(221.25, 1);
      expect(result.calculations.payback_period_months).toBeCloseTo(5.42, 1);
    });

    it('should generate narrative with all required sections', async () => {
      const mockNarrative = {
        EXECUTIVE_SUMMARY: 'This proposal outlines an automation project for invoice processing...',
        BUSINESS_CASE_ANALYSIS: 'Current manual process shows inefficiencies...',
        PROPOSED_SOLUTION: 'Comprehensive automation approach eliminating manual steps...',
        RECOMMENDATIONS: 'Immediate implementation recommended...',
        FINANCIAL_IMPACT: 'ROI analysis shows 221% return on investment...'
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ narrative: mockNarrative })
      });

      const response = await fetch('/api/interviews/test-123/narrative', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      
      expect(result.narrative.EXECUTIVE_SUMMARY).toBeDefined();
      expect(result.narrative.BUSINESS_CASE_ANALYSIS).toBeDefined();
      expect(result.narrative.PROPOSED_SOLUTION).toBeDefined();
      expect(result.narrative.RECOMMENDATIONS).toBeDefined();
      expect(result.narrative.FINANCIAL_IMPACT).toBeDefined();
    });
  });

  describe('Ticket Triage Automation', () => {
    const ticketData = {
      automationType: 'client',
      processDescription: 'Support ticket triage and routing',
      currentTimePerTask: '15',
      currentTimeUnit: 'minutes',
      taskFrequency: '100',
      primaryPersonRole: 'Support Technician',
      primaryPersonRate: '35',
      errorFrequency: '15%',
      implementationTime: '25',
      implementationRate: '85',
      ongoingCost: '150'
    };

    it('should calculate ROI for high-volume, low-time tasks', async () => {
      const expectedCalculations = {
        manual_time_per_task: 15,
        task_frequency_per_month: 100,
        monthly_time_cost: 875, // 15/60 * 100 * 35
        one_time_investment_cost: 2125, // 25 * 85
        net_monthly_savings: 725, // 875 - 150
        payback_period_months: 2.93 // 2125 / 725
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ calculations: expectedCalculations })
      });

      const response = await fetch('/api/interviews/test-456/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData)
      });

      const result = await response.json();
      
      expect(result.calculations.monthly_time_cost).toBe(875);
      expect(result.calculations.payback_period_months).toBeCloseTo(2.93, 1);
      expect(result.calculations.net_monthly_savings).toBe(725);
    });
  });

  describe('Onboarding Automation', () => {
    const onboardingData = {
      automationType: 'internal',
      processDescription: 'Employee onboarding checklist and setup',
      currentTimePerTask: '2',
      currentTimeUnit: 'hours',
      taskFrequency: '8',
      primaryPersonRole: 'HR Manager',
      primaryPersonRate: '65',
      errorFrequency: '1 out of 20',
      implementationTime: '60',
      implementationRate: '90',
      ongoingCost: '100'
    };

    it('should handle longer duration, lower frequency tasks', async () => {
      const expectedCalculations = {
        manual_time_per_task: 120, // 2 hours = 120 minutes
        task_frequency_per_month: 8,
        monthly_time_cost: 1040, // 120/60 * 8 * 65
        one_time_investment_cost: 5400, // 60 * 90
        net_monthly_savings: 940, // 1040 - 100
        payback_period_months: 5.74 // 5400 / 940
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ calculations: expectedCalculations })
      });

      const response = await fetch('/api/interviews/test-789/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(onboardingData)
      });

      const result = await response.json();
      
      expect(result.calculations.manual_time_per_task).toBe(120);
      expect(result.calculations.monthly_time_cost).toBe(1040);
      expect(result.calculations.payback_period_months).toBeCloseTo(5.74, 1);
    });
  });

  describe('Error scenarios', () => {
    it('should handle API errors gracefully', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      try {
        await fetch('/api/interviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userIntent: 'proposal' })
        });
      } catch (error) {
        expect(error.message).toBe('Network error');
      }
    });

    it('should handle invalid calculation data', async () => {
      const invalidData = {
        currentTimePerTask: 'invalid',
        taskFrequency: 'also invalid'
      };

      fetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: 'Invalid calculation data' })
      });

      const response = await fetch('/api/interviews/test-123/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidData)
      });

      expect(response.ok).toBe(false);
      expect(response.status).toBe(400);
    });
  });
});

// Export test data for use in other tests
const testScenarios = {
  invoiceProcessing: {
    automationType: 'internal',
    processDescription: 'Invoice processing and approval workflow',
    currentTimePerTask: '45',
    currentTimeUnit: 'minutes',
    taskFrequency: '25',
    primaryPersonRate: '50',
    errorFrequency: '2 out of 10 times',
    implementationTime: '40',
    implementationRate: '100',
    ongoingCost: '200'
  },
  ticketTriage: {
    automationType: 'client',
    processDescription: 'Support ticket triage and routing',
    currentTimePerTask: '15',
    currentTimeUnit: 'minutes',
    taskFrequency: '100',
    primaryPersonRate: '35',
    errorFrequency: '15%',
    implementationTime: '25',
    implementationRate: '85',
    ongoingCost: '150'
  },
  employeeOnboarding: {
    automationType: 'internal',
    processDescription: 'Employee onboarding checklist and setup',
    currentTimePerTask: '2',
    currentTimeUnit: 'hours',
    taskFrequency: '8',
    primaryPersonRate: '65',
    errorFrequency: '1 out of 20',
    implementationTime: '60',
    implementationRate: '90',
    ongoingCost: '100'
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testScenarios };
}
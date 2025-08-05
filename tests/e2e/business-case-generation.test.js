// End-to-end tests for business case generation
const { describe, it, expect, beforeAll, afterAll } = require('@jest/globals');

// Mock browser environment for E2E testing
const testEnvironment = {
  baseUrl: 'http://localhost:5000',
  timeout: 30000
};

describe('End-to-End Business Case Generation', () => {
  let interviewId;
  
  beforeAll(async () => {
    // Setup test environment
    console.log('Starting E2E tests for IMPACT Business Case Builder');
  });

  afterAll(async () => {
    // Cleanup
    console.log('E2E tests completed');
  });

  describe('Complete Invoice Processing Workflow', () => {
    const invoiceProcessingData = {
      automationType: 'internal',
      processDescription: 'Invoice processing and approval workflow',
      processSteps: '1. Receive invoice via email 2. Extract vendor and amount data 3. Validate against PO 4. Route for manager approval 5. Process payment in accounting system',
      currentTimePerTask: '45',
      currentTimeUnit: 'minutes',
      taskFrequency: '25',
      primaryPersonRole: 'Accounts Payable Specialist',
      primaryPersonRate: '50',
      commonErrors: 'Incorrect data entry, duplicate invoices, missed approvals, wrong GL codes',
      errorDiscovery: 'During monthly reconciliation and vendor inquiries',
      errorFrequency: '2 out of 10 times',
      fixingErrors: 'Manual review, correction, and reprocessing',
      errorRecoveryTime: '30',
      errorImpact: 'Delayed payments, vendor relations issues, late fees',
      implementationTime: '40',
      implementationTimeUnit: 'hours',
      implementationRate: '100',
      implementationCost: '4000',
      ongoingCostDescription: 'Monthly maintenance, monitoring, and system updates',
      ongoingCost: '200',
      ongoingCostFrequency: 'monthly',
      maintenanceTimeHours: '4',
      additionalPeople: [
        {
          role: 'Finance Manager',
          timePerTask: '15',
          timeUnit: 'minutes',
          hourlyRate: '75'
        }
      ]
    };

    it('should create interview and complete full workflow', async () => {
      // Step 1: Create interview
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      expect(createResponse.ok).toBe(true);
      const interview = await createResponse.json();
      interviewId = interview.id;
      
      expect(interview.id).toBeDefined();
      expect(interview.userIntent).toBe('proposal');
      
      // Step 2: Calculate ROI
      const calcResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${interviewId}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoiceProcessingData)
      });
      
      expect(calcResponse.ok).toBe(true);
      const calculations = await calcResponse.json();
      
      // Verify calculations
      expect(calculations.calculations.manual_time_per_task).toBe(45);
      expect(calculations.calculations.task_frequency_per_month).toBe(25);
      expect(calculations.calculations.monthly_time_cost).toBeCloseTo(937.5, 1);
      expect(calculations.calculations.net_monthly_savings).toBeGreaterThan(500);
      expect(calculations.calculations.first_year_roi_percent).toBeGreaterThan(100);
      expect(calculations.calculations.payback_period_months).toBeLessThan(12);
      
      // Step 3: Generate narrative
      const narrativeResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${interviewId}/narrative`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      expect(narrativeResponse.ok).toBe(true);
      const narrative = await narrativeResponse.json();
      
      // Verify narrative sections
      expect(narrative.narrative.EXECUTIVE_SUMMARY).toBeDefined();
      expect(narrative.narrative.BUSINESS_CASE_ANALYSIS).toBeDefined();
      expect(narrative.narrative.PROPOSED_SOLUTION).toBeDefined();
      expect(narrative.narrative.RECOMMENDATIONS).toBeDefined();
      expect(narrative.narrative.FINANCIAL_IMPACT).toBeDefined();
      
      // Verify narrative content quality
      expect(narrative.narrative.EXECUTIVE_SUMMARY).toContain('automation');
      expect(narrative.narrative.FINANCIAL_IMPACT).toContain('ROI');
      expect(narrative.narrative.FINANCIAL_IMPACT).toContain('$');
      
      console.log('✅ Invoice Processing Workflow Completed Successfully');
      console.log(`Monthly Savings: $${calculations.calculations.net_monthly_savings}`);
      console.log(`ROI: ${calculations.calculations.first_year_roi_percent}%`);
      console.log(`Payback: ${calculations.calculations.payback_period_months} months`);
    });
  });

  describe('Support Ticket Triage Workflow', () => {
    const ticketTriageData = {
      automationType: 'client',
      processDescription: 'Support ticket triage and routing to appropriate technicians',
      currentTimePerTask: '15',
      currentTimeUnit: 'minutes',
      taskFrequency: '100',
      primaryPersonRole: 'Support Technician Level 1',
      primaryPersonRate: '35',
      errorFrequency: '15%',
      implementationTime: '25',
      implementationTimeUnit: 'hours',
      implementationRate: '85',
      ongoingCost: '150'
    };

    it('should handle high-volume, quick tasks', async () => {
      // Create new interview
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      const interview = await createResponse.json();
      const ticketInterviewId = interview.id;
      
      // Calculate
      const calcResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${ticketInterviewId}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketTriageData)
      });
      
      const calculations = await calcResponse.json();
      
      // High frequency should result in good savings despite lower time per task
      expect(calculations.calculations.task_frequency_per_month).toBe(100);
      expect(calculations.calculations.monthly_time_cost).toBeCloseTo(875, 10); // 15/60 * 100 * 35
      expect(calculations.calculations.net_monthly_savings).toBeGreaterThan(600);
      expect(calculations.calculations.payback_period_months).toBeLessThan(4);
      
      console.log('✅ Ticket Triage Workflow Completed Successfully');
    });
  });

  describe('Employee Onboarding Workflow', () => {
    const onboardingData = {
      automationType: 'internal',
      processDescription: 'Employee onboarding checklist and account setup',
      currentTimePerTask: '2',
      currentTimeUnit: 'hours',
      taskFrequency: '8',
      primaryPersonRole: 'HR Manager',
      primaryPersonRate: '65',
      errorFrequency: '1 out of 20',
      implementationTime: '60',
      implementationTimeUnit: 'hours',
      implementationRate: '90',
      ongoingCost: '100'
    };

    it('should handle lower frequency, longer duration tasks', async () => {
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      const interview = await createResponse.json();
      const onboardingInterviewId = interview.id;
      
      const calcResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${onboardingInterviewId}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(onboardingData)
      });
      
      const calculations = await calcResponse.json();
      
      // Lower frequency but higher value per task
      expect(calculations.calculations.manual_time_per_task).toBe(120); // 2 hours
      expect(calculations.calculations.monthly_time_cost).toBeCloseTo(1040, 10); // 120/60 * 8 * 65
      expect(calculations.calculations.net_monthly_savings).toBeGreaterThan(900);
      
      console.log('✅ Onboarding Workflow Completed Successfully');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid interview ID gracefully', async () => {
      const response = await fetch(`${testEnvironment.baseUrl}/api/interviews/invalid-id/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentTimePerTask: '30' })
      });
      
      expect(response.ok).toBe(false);
      expect(response.status).toBe(404);
    });

    it('should handle missing required calculation data', async () => {
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      const interview = await createResponse.json();
      
      const calcResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${interview.id}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}) // Empty data
      });
      
      // Should still succeed but with empty/default calculations
      expect(calcResponse.ok).toBe(true);
      const result = await calcResponse.json();
      expect(result.calculations).toBeDefined();
    });

    it('should handle narrative generation without calculations', async () => {
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      const interview = await createResponse.json();
      
      const narrativeResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${interview.id}/narrative`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      // Should succeed but generate generic narrative
      expect(narrativeResponse.ok).toBe(true);
      const result = await narrativeResponse.json();
      expect(result.narrative).toBeDefined();
    });
  });

  describe('Performance Tests', () => {
    it('should complete calculations within reasonable time', async () => {
      const start = Date.now();
      
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      const interview = await createResponse.json();
      
      const calcResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${interview.id}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTimePerTask: '60',
          taskFrequency: '50',
          primaryPersonRate: '75',
          implementationTime: '30',
          implementationRate: '120'
        })
      });
      
      const end = Date.now();
      const duration = end - start;
      
      expect(calcResponse.ok).toBe(true);
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
      
      console.log(`Calculation completed in ${duration}ms`);
    });

    it('should generate narrative within reasonable time', async () => {
      const createResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIntent: 'proposal' })
      });
      
      const interview = await createResponse.json();
      
      // Add some calculations first
      await fetch(`${testEnvironment.baseUrl}/api/interviews/${interview.id}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTimePerTask: '45',
          taskFrequency: '20',
          primaryPersonRate: '60'
        })
      });
      
      const start = Date.now();
      
      const narrativeResponse = await fetch(`${testEnvironment.baseUrl}/api/interviews/${interview.id}/narrative`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const end = Date.now();
      const duration = end - start;
      
      expect(narrativeResponse.ok).toBe(true);
      expect(duration).toBeLessThan(30000); // Should complete within 30 seconds
      
      console.log(`Narrative generation completed in ${duration}ms`);
    });
  });
});

// Test runner configuration
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    testEnvironment,
    timeout: 30000
  };
}
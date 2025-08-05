// Unit tests for IMPACT Calculator
const { describe, it, expect, beforeEach } = require('@jest/globals');

// Mock the calculator class (would normally import from server)
class IMPACTCalculator {
  static calculate(data) {
    if (!data) return {};
    
    const calc = {};
    
    // Parse time input
    const timeField = data.currentTimePerTask || data.timeToComplete || data.manual_time_per_task;
    const timeUnit = data.currentTimeUnit || data.timeUnit || 'minutes';
    
    if (timeField) {
      let timeInMinutes = parseFloat(timeField);
      if (timeUnit === 'hours') {
        timeInMinutes *= 60;
      }
      calc.manual_time_per_task = timeInMinutes;
    }
    
    // Parse frequency
    const frequency = data.taskFrequency || data.task_frequency_per_month || data.frequency;
    if (frequency) {
      calc.task_frequency_per_month = parseFloat(frequency);
    }
    
    // Parse hourly rate
    const rate = data.primaryPersonRate || data.hourly_rate;
    if (rate) {
      calc.primary_employee_hourly_rate = parseFloat(rate);
    }
    
    // Calculate monthly time cost
    if (calc.manual_time_per_task && calc.task_frequency_per_month && calc.primary_employee_hourly_rate) {
      calc.monthly_time_cost = (calc.manual_time_per_task / 60) * calc.task_frequency_per_month * calc.primary_employee_hourly_rate;
    }
    
    // Parse error frequency
    const errorFreq = data.errorFrequency;
    if (errorFreq) {
      let errorRate = 0;
      if (errorFreq.includes('%')) {
        errorRate = parseFloat(errorFreq.replace('%', ''));
      } else if (errorFreq.includes('out of')) {
        const parts = errorFreq.match(/(\d+)\s*out\s*of\s*(\d+)/);
        if (parts) {
          errorRate = (parseFloat(parts[1]) / parseFloat(parts[2])) * 100;
        }
      }
      calc.error_rate_percent = errorRate;
    }
    
    // Calculate investment costs
    const implTime = data.implementationTime;
    const implRate = data.implementationRate;
    if (implTime && implRate) {
      calc.one_time_investment_cost = parseFloat(implTime) * parseFloat(implRate);
    }
    
    // Calculate ongoing costs
    const ongoingCost = data.ongoingCost || data.monthly_automation_cost || 0;
    calc.monthly_automation_cost = parseFloat(ongoingCost) || 0;
    
    // Calculate total manual cost
    calc.total_monthly_manual_cost = calc.monthly_time_cost || 0;
    
    // Calculate net savings
    if (calc.total_monthly_manual_cost && calc.monthly_automation_cost !== undefined) {
      calc.net_monthly_savings = calc.total_monthly_manual_cost - calc.monthly_automation_cost;
      calc.annual_savings = calc.net_monthly_savings * 12;
    }
    
    // Calculate ROI and payback
    if (calc.one_time_investment_cost && calc.net_monthly_savings) {
      calc.payback_period_months = calc.one_time_investment_cost / calc.net_monthly_savings;
      if (calc.annual_savings) {
        calc.first_year_roi_percent = (calc.annual_savings / calc.one_time_investment_cost) * 100;
      }
    }
    
    return calc;
  }
}

describe('IMPACT Calculator', () => {
  describe('Basic calculations', () => {
    it('should calculate monthly time cost correctly', () => {
      const data = {
        currentTimePerTask: '60',
        currentTimeUnit: 'minutes',
        taskFrequency: '20',
        primaryPersonRate: '50'
      };
      
      const result = IMPACTCalculator.calculate(data);
      
      expect(result.manual_time_per_task).toBe(60);
      expect(result.task_frequency_per_month).toBe(20);
      expect(result.primary_employee_hourly_rate).toBe(50);
      expect(result.monthly_time_cost).toBe(1000); // 60min/60 * 20 * $50 = $1000
    });

    it('should handle time in hours correctly', () => {
      const data = {
        currentTimePerTask: '1.5',
        currentTimeUnit: 'hours',
        taskFrequency: '10',
        primaryPersonRate: '75'
      };
      
      const result = IMPACTCalculator.calculate(data);
      
      expect(result.manual_time_per_task).toBe(90); // 1.5 hours = 90 minutes
      expect(result.monthly_time_cost).toBe(1125); // 90min/60 * 10 * $75 = $1125
    });

    it('should parse error frequencies correctly', () => {
      const testCases = [
        { input: '20%', expected: 20 },
        { input: '1 out of 10', expected: 10 },
        { input: '2 out of 20', expected: 10 },
        { input: '5 out of 100', expected: 5 }
      ];

      testCases.forEach(({ input, expected }) => {
        const data = { errorFrequency: input };
        const result = IMPACTCalculator.calculate(data);
        expect(result.error_rate_percent).toBe(expected);
      });
    });

    it('should calculate ROI and payback correctly', () => {
      const data = {
        currentTimePerTask: '45',
        currentTimeUnit: 'minutes',
        taskFrequency: '25',
        primaryPersonRate: '50',
        implementationTime: '40',
        implementationRate: '100',
        ongoingCost: '200'
      };
      
      const result = IMPACTCalculator.calculate(data);
      
      expect(result.monthly_time_cost).toBe(937.5); // 45/60 * 25 * 50
      expect(result.one_time_investment_cost).toBe(4000); // 40 * 100
      expect(result.monthly_automation_cost).toBe(200);
      expect(result.net_monthly_savings).toBe(737.5); // 937.5 - 200
      expect(result.annual_savings).toBe(8850); // 737.5 * 12
      expect(result.payback_period_months).toBeCloseTo(5.42, 2); // 4000 / 737.5
      expect(result.first_year_roi_percent).toBeCloseTo(221.25, 2); // (8850 / 4000) * 100
    });
  });

  describe('Edge cases', () => {
    it('should handle empty data gracefully', () => {
      const result = IMPACTCalculator.calculate({});
      expect(result).toEqual({});
    });

    it('should handle null/undefined data', () => {
      expect(IMPACTCalculator.calculate(null)).toEqual({});
      expect(IMPACTCalculator.calculate(undefined)).toEqual({});
    });

    it('should handle missing required fields', () => {
      const data = {
        currentTimePerTask: '60',
        // Missing frequency and rate
      };
      
      const result = IMPACTCalculator.calculate(data);
      expect(result.manual_time_per_task).toBe(60);
      expect(result.monthly_time_cost).toBeUndefined();
    });

    it('should handle zero values correctly', () => {
      const data = {
        currentTimePerTask: '0',
        taskFrequency: '0',
        primaryPersonRate: '0'
      };
      
      const result = IMPACTCalculator.calculate(data);
      expect(result.monthly_time_cost).toBe(0);
    });
  });

  describe('Real-world scenarios', () => {
    it('should calculate invoice processing automation', () => {
      const data = {
        automationType: 'internal',
        processDescription: 'Invoice processing and approval workflow',
        currentTimePerTask: '45',
        currentTimeUnit: 'minutes',
        taskFrequency: '25',
        primaryPersonRole: 'Accounts Payable Specialist',
        primaryPersonRate: '50',
        errorFrequency: '2 out of 10',
        implementationTime: '40',
        implementationRate: '100',
        ongoingCost: '200'
      };
      
      const result = IMPACTCalculator.calculate(data);
      
      expect(result.manual_time_per_task).toBe(45);
      expect(result.task_frequency_per_month).toBe(25);
      expect(result.error_rate_percent).toBe(20);
      expect(result.monthly_time_cost).toBe(937.5);
      expect(result.net_monthly_savings).toBe(737.5);
      expect(result.first_year_roi_percent).toBeCloseTo(221.25, 2);
    });

    it('should calculate ticket triage automation', () => {
      const data = {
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
      
      const result = IMPACTCalculator.calculate(data);
      
      expect(result.monthly_time_cost).toBe(875); // 15/60 * 100 * 35
      expect(result.one_time_investment_cost).toBe(2125); // 25 * 85
      expect(result.net_monthly_savings).toBe(725); // 875 - 150
      expect(result.payback_period_months).toBeCloseTo(2.93, 2); // 2125 / 725
    });

    it('should calculate onboarding automation', () => {
      const data = {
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
      
      const result = IMPACTCalculator.calculate(data);
      
      expect(result.manual_time_per_task).toBe(120); // 2 hours = 120 minutes
      expect(result.monthly_time_cost).toBe(1040); // 120/60 * 8 * 65
      expect(result.one_time_investment_cost).toBe(5400); // 60 * 90
      expect(result.net_monthly_savings).toBe(940); // 1040 - 100
      expect(result.payback_period_months).toBeCloseTo(5.74, 2);
    });
  });
});

// Export for use in other test files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { IMPACTCalculator };
}
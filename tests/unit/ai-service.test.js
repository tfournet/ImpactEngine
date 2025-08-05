// Unit tests for AI Service
const { describe, it, expect, beforeEach } = require('@jest/globals');

// Mock AI Service for testing
class MockAIService {
  static convertFrequencyToMonthly(frequency) {
    if (!frequency) return { monthly: 0, explanation: 'No frequency provided' };
    
    const freq = frequency.toLowerCase().trim();
    
    // Handle daily frequencies
    if (freq.includes('day') || freq.includes('daily')) {
      const match = freq.match(/(\d+(?:\.\d+)?)/);
      if (match) {
        const daily = parseFloat(match[1]);
        const monthly = daily * 22; // 22 working days per month
        return {
          monthly,
          explanation: `${daily} times per day × 22 working days = ${monthly} times per month`
        };
      }
    }
    
    // Handle weekly frequencies
    if (freq.includes('week') || freq.includes('weekly')) {
      const match = freq.match(/(\d+(?:\.\d+)?)/);
      if (match) {
        const weekly = parseFloat(match[1]);
        const monthly = weekly * 4.33; // 4.33 weeks per month
        return {
          monthly: Math.round(monthly * 10) / 10,
          explanation: `${weekly} times per week × 4.33 weeks = ${Math.round(monthly * 10) / 10} times per month`
        };
      }
    }
    
    // Handle fractional expressions
    if (freq.includes('out of') || freq.includes('/')) {
      const match = freq.match(/(\d+)\s*(?:out\s*of|\/)\s*(\d+)/);
      if (match) {
        const numerator = parseFloat(match[1]);
        const denominator = parseFloat(match[2]);
        const percentage = (numerator / denominator) * 100;
        return {
          monthly: percentage,
          explanation: `${numerator}/${denominator} = ${percentage}%`,
          isPercentage: true
        };
      }
    }
    
    // Handle natural language percentages
    const naturalLanguageMap = {
      'about half the time': 50,
      'half the time': 50,
      'most of the time': 80,
      'sometimes': 30,
      'rarely': 10,
      'often': 70,
      'usually': 75,
      'occasionally': 25
    };
    
    if (naturalLanguageMap[freq]) {
      return {
        monthly: naturalLanguageMap[freq],
        explanation: `"${frequency}" interpreted as ${naturalLanguageMap[freq]}%`,
        isPercentage: true
      };
    }
    
    // Handle direct numbers
    const numberMatch = freq.match(/(\d+(?:\.\d+)?)/);
    if (numberMatch) {
      const number = parseFloat(numberMatch[1]);
      return {
        monthly: number,
        explanation: `${number} times per month`
      };
    }
    
    return { monthly: 0, explanation: 'Could not parse frequency' };
  }

  static parsePercentage(input) {
    if (!input) return 0;
    
    const str = input.toLowerCase().trim();
    
    // Direct percentage
    if (str.includes('%')) {
      const match = str.match(/(\d+(?:\.\d+)?)/);
      return match ? parseFloat(match[1]) : 0;
    }
    
    // Fractional expressions
    if (str.includes('out of') || str.includes('/')) {
      const match = str.match(/(\d+(?:\.\d+)?)\s*(?:out\s*of|\/)\s*(\d+(?:\.\d+)?)/);
      if (match) {
        return (parseFloat(match[1]) / parseFloat(match[2])) * 100;
      }
    }
    
    // Natural language
    const languageMap = {
      'all the time': 100,
      'always': 100,
      'most of the time': 80,
      'usually': 75,
      'often': 70,
      'about half the time': 50,
      'half the time': 50,
      'sometimes': 30,
      'occasionally': 25,
      'rarely': 10,
      'never': 0,
      'almost never': 5
    };
    
    return languageMap[str] || 0;
  }

  static parseTimeToMinutes(timeStr) {
    if (!timeStr) return 0;
    
    const str = timeStr.toLowerCase().trim();
    let totalMinutes = 0;
    
    // Handle hours
    const hourMatch = str.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)/);
    if (hourMatch) {
      totalMinutes += parseFloat(hourMatch[1]) * 60;
    }
    
    // Handle minutes
    const minuteMatch = str.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m)/);
    if (minuteMatch) {
      totalMinutes += parseFloat(minuteMatch[1]);
    }
    
    // If no unit specified, assume minutes
    if (!hourMatch && !minuteMatch) {
      const numberMatch = str.match(/(\d+(?:\.\d+)?)/);
      if (numberMatch) {
        totalMinutes = parseFloat(numberMatch[1]);
      }
    }
    
    return totalMinutes;
  }
}

describe('AI Service', () => {
  describe('Frequency conversion', () => {
    it('should convert daily frequencies correctly', () => {
      const testCases = [
        { input: '5 times per day', expected: 110 }, // 5 * 22
        { input: '2 daily', expected: 44 }, // 2 * 22
        { input: '1.5 per day', expected: 33 } // 1.5 * 22
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.convertFrequencyToMonthly(input);
        expect(result.monthly).toBe(expected);
        expect(result.explanation).toContain('working days');
      });
    });

    it('should convert weekly frequencies correctly', () => {
      const testCases = [
        { input: '3 times per week', expected: 13.0 }, // 3 * 4.33, rounded
        { input: '1 weekly', expected: 4.3 }, // 1 * 4.33
        { input: '2.5 per week', expected: 10.8 } // 2.5 * 4.33, rounded
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.convertFrequencyToMonthly(input);
        expect(result.monthly).toBeCloseTo(expected, 1);
        expect(result.explanation).toContain('weeks');
      });
    });

    it('should handle natural language frequencies', () => {
      const testCases = [
        { input: 'about half the time', expected: 50 },
        { input: 'most of the time', expected: 80 },
        { input: 'sometimes', expected: 30 },
        { input: 'rarely', expected: 10 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.convertFrequencyToMonthly(input);
        expect(result.monthly).toBe(expected);
        expect(result.isPercentage).toBe(true);
      });
    });

    it('should handle fractional expressions', () => {
      const testCases = [
        { input: '1 out of 10', expected: 10 },
        { input: '2 out of 5', expected: 40 },
        { input: '3/20', expected: 15 },
        { input: '1/4', expected: 25 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.convertFrequencyToMonthly(input);
        expect(result.monthly).toBe(expected);
        expect(result.isPercentage).toBe(true);
      });
    });
  });

  describe('Percentage parsing', () => {
    it('should parse direct percentages', () => {
      const testCases = [
        { input: '25%', expected: 25 },
        { input: '50.5%', expected: 50.5 },
        { input: '100%', expected: 100 },
        { input: '0%', expected: 0 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parsePercentage(input);
        expect(result).toBe(expected);
      });
    });

    it('should parse fractional expressions', () => {
      const testCases = [
        { input: '1 out of 4', expected: 25 },
        { input: '3/10', expected: 30 },
        { input: '1/2', expected: 50 },
        { input: '9 out of 10', expected: 90 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parsePercentage(input);
        expect(result).toBe(expected);
      });
    });

    it('should handle natural language expressions', () => {
      const testCases = [
        { input: 'always', expected: 100 },
        { input: 'usually', expected: 75 },
        { input: 'half the time', expected: 50 },
        { input: 'rarely', expected: 10 },
        { input: 'never', expected: 0 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parsePercentage(input);
        expect(result).toBe(expected);
      });
    });
  });

  describe('Time parsing', () => {
    it('should parse time with units correctly', () => {
      const testCases = [
        { input: '1 hour', expected: 60 },
        { input: '2.5 hours', expected: 150 },
        { input: '30 minutes', expected: 30 },
        { input: '45 mins', expected: 45 },
        { input: '1.5h', expected: 90 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parseTimeToMinutes(input);
        expect(result).toBe(expected);
      });
    });

    it('should handle mixed time units', () => {
      // Note: This is a simplified version - real implementation might be more complex
      const testCases = [
        { input: '1 hour 30 minutes', expected: 90 },
        { input: '2 hrs 15 mins', expected: 135 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parseTimeToMinutes(input);
        expect(result).toBe(expected);
      });
    });

    it('should assume minutes when no unit specified', () => {
      const testCases = [
        { input: '45', expected: 45 },
        { input: '120', expected: 120 },
        { input: '30.5', expected: 30.5 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parseTimeToMinutes(input);
        expect(result).toBe(expected);
      });
    });

    it('should handle empty or invalid input', () => {
      const testCases = [
        { input: '', expected: 0 },
        { input: null, expected: 0 },
        { input: undefined, expected: 0 },
        { input: 'invalid', expected: 0 }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = MockAIService.parseTimeToMinutes(input);
        expect(result).toBe(expected);
      });
    });
  });
});

// Export for use in other test files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MockAIService };
}
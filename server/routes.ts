import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInterviewSchema, CalculationSchema, type Calculations } from "@shared/schema";
import { z } from "zod";
import { AIService } from "./ai-service";

// Utility function to parse time strings to minutes
function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  
  const str = timeStr.toLowerCase();
  let totalMinutes = 0;
  
  // Handle hours and minutes combined (e.g., "1.5 hours", "90 minutes")
  const hourMatch = str.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)/);
  const minuteMatch = str.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m)/);
  
  if (hourMatch) {
    totalMinutes += parseFloat(hourMatch[1]) * 60;
  }
  
  if (minuteMatch) {
    totalMinutes += parseFloat(minuteMatch[1]);
  }
  
  // If no time unit specified, assume it's a number representing minutes
  if (!hourMatch && !minuteMatch) {
    const numberMatch = str.match(/(\d+(?:\.\d+)?)/);
    if (numberMatch) {
      totalMinutes = parseFloat(numberMatch[1]);
    }
  }
  
  return totalMinutes;
}

// IMPACT Framework calculation engine
class IMPACTCalculator {
  static generateFormulaExplanations(data: any, calc: Calculations): string[] {
    const explanations: string[] = [];
    
    // Phase 1: Identify costs
    if (calc.monthly_time_cost !== undefined) {
      const timeInHours = calc.manual_time_per_task! / 60;
      explanations.push(`**📊 IDENTIFY Phase - Manual Labor Cost:**`);
      
      // Show frequency conversion if it was converted from daily/weekly
      const originalFrequency = data.task_frequency_per_month?.toString() || '';
      const frequencyConversion = AIService.convertFrequencyToMonthly(originalFrequency);
      if (frequencyConversion.explanation.includes('×')) {
        explanations.push(`*Frequency conversion: ${frequencyConversion.explanation}*`);
      }
      
      explanations.push(`${calc.manual_time_per_task} minutes ÷ 60 × ${calc.task_frequency_per_month} tasks × $${calc.primary_employee_hourly_rate}/hour = **$${calc.monthly_time_cost.toLocaleString()}/month**`);
      
      if (calc.additional_people_cost && calc.additional_people_cost > 0) {
        explanations.push(`Additional people: ${data.additional_people_time_per_task} minutes ÷ 60 × ${calc.task_frequency_per_month} tasks × $${data.additional_people_average_hourly_rate}/hour = **$${calc.additional_people_cost.toLocaleString()}/month**`);
      }
    }
    
    // Phase 1: Measure risk costs  
    if (calc.monthly_rework_cost !== undefined && calc.monthly_rework_cost > 0) {
      explanations.push(`**⚠️ MEASURE Phase - Error Costs:**`);
      explanations.push(`${calc.task_frequency_per_month} tasks × ${calc.error_rate_percent}% error rate × ${calc.rework_time_per_error} minutes ÷ 60 × $${calc.primary_employee_hourly_rate}/hour = **$${calc.monthly_rework_cost.toLocaleString()}/month rework cost**`);
    }
    
    // Phase 2: Project investment
    if (calc.one_time_investment_cost !== undefined && calc.one_time_investment_cost > 0) {
      explanations.push(`**💰 PROJECT Phase - Investment Cost:**`);
      if (data.dev_time_hours && data.dev_hourly_rate) {
        explanations.push(`${data.dev_time_hours} hours × $${data.dev_hourly_rate}/hour = **$${calc.one_time_investment_cost.toLocaleString()} upfront investment**`);
      } else if (data.upfront_investment) {
        explanations.push(`Upfront investment: **$${calc.one_time_investment_cost.toLocaleString()}**`);
      }
    }
    
    // Phase 2: Account for ongoing costs
    if (calc.monthly_automation_cost !== undefined && calc.monthly_automation_cost > 0) {
      explanations.push(`**🔄 ACCOUNT Phase - Ongoing Costs:**`);
      explanations.push(`Monthly automation costs: **$${calc.monthly_automation_cost.toLocaleString()}/month**`);
    }
    
    // Phase 3: Calculate total impact
    if (calc.net_monthly_savings !== undefined) {
      explanations.push(`**🎯 CALCULATE Phase - Net Savings:**`);
      explanations.push(`$${calc.total_monthly_manual_cost?.toLocaleString()} manual costs - $${calc.monthly_automation_cost?.toLocaleString() || 0} automation costs = **$${calc.net_monthly_savings.toLocaleString()}/month net savings**`);
      
      if (calc.annual_savings !== undefined) {
        explanations.push(`Annual savings: $${calc.net_monthly_savings.toLocaleString()} × 12 = **$${calc.annual_savings.toLocaleString()}/year**`);
      }
    }
    
    // Phase 3: Track ROI metrics
    if (calc.payback_period_months !== undefined && calc.first_year_roi_percent !== undefined) {
      explanations.push(`**📈 TRACK Phase - ROI Metrics:**`);
      if (calc.payback_period_months < 1) {
        explanations.push(`Payback period: **${Math.round(calc.payback_period_months * 30)} days** (less than 1 month!)`);
      } else {
        explanations.push(`Payback period: **${calc.payback_period_months.toFixed(1)} months**`);
      }
      
      if (calc.first_year_roi_percent < 999) {
        explanations.push(`First-year ROI: **${calc.first_year_roi_percent.toFixed(1)}%**`);
      } else {
        explanations.push(`First-year ROI: **Exceptional** (no upfront investment)`);
      }
    }
    
    return explanations;
  }

  static calculate(data: any): Calculations {
    console.log('🧮 IMPACT Calculator called with data:', Object.keys(data || {}));
    console.log('🧮 Current time data: timePerTask=', data.currentTimePerTask, 'timeUnit=', data.currentTimeUnit);
    
    if (!data) {
      console.log('❌ No data provided to calculator');
      return {};
    }
    
    const calc: Calculations = {};
    
    // Phase 1: Quantify the Problem - Identify Manual Costs
    const timeField = data.currentTimePerTask || data.timeToComplete || data.manual_time_per_task || data.current_time_per_task;
    const frequencyField = data.taskFrequency || data.frequency || data.task_frequency_per_month || data.task_frequency;
    const rateField = data.primaryPersonRate || data.primary_employee_hourly_rate || data.primary_person_rate;
    
    if (timeField && frequencyField && rateField) {
      // Parse conversational time input with unit support
      const timeInput = timeField.toLowerCase();
      const timeUnit = data.currentTimeUnit || data.timeUnit || 'minutes';
      let minutes = 0;
      
      // Extract hours and minutes from conversational input
      const hourMatch = timeInput.match(/(\d+(?:\.\d+)?)\s*hour/);
      const minuteMatch = timeInput.match(/(\d+(?:\.\d+)?)\s*minute/);
      const numberOnlyMatch = timeInput.match(/^(\d+(?:\.\d+)?)$/);
      
      if (hourMatch && minuteMatch) {
        // "1 hour 15 minutes" or "1 hour and 15 minutes"
        minutes = parseFloat(hourMatch[1]) * 60 + parseFloat(minuteMatch[1]);
      } else if (hourMatch) {
        // "1.5 hours" or "2 hours"
        minutes = parseFloat(hourMatch[1]) * 60;
      } else if (minuteMatch) {
        // "45 minutes"
        minutes = parseFloat(minuteMatch[1]);
      } else if (numberOnlyMatch) {
        // Just a number - check the unit field
        const timeValue = parseFloat(numberOnlyMatch[1]);
        console.log(`🕐 Time parsing: value=${timeValue}, unit="${timeUnit}"`);
        if (timeUnit && timeUnit.toLowerCase().includes('hour')) {
          minutes = timeValue * 60;
          console.log(`✅ Converted ${timeValue} hours to ${minutes} minutes`);
        } else {
          // Default to minutes if unit not specified or is minutes
          minutes = timeValue;
          console.log(`✅ Using ${timeValue} as minutes directly`);
        }
      }
      
      calc.manual_time_per_task = minutes;
      
      // Use AI service to convert frequency to monthly values (handles daily/weekly inputs)
      const frequencyConversion = AIService.convertFrequencyToMonthly(frequencyField.toString());
      calc.task_frequency_per_month = frequencyConversion.value;
      console.log(`Frequency conversion: "${frequencyField}" -> ${frequencyConversion.value} (${frequencyConversion.explanation})`);
      
      // Parse hourly rate from various formats ($25/hour, $25, 25)
      const rateString = rateField.toString().replace(/[$\/hour]/g, '');
      calc.primary_employee_hourly_rate = parseFloat(rateString);
      
      // Calculate primary person time costs (convert minutes to hours)
      calc.monthly_time_cost = (calc.manual_time_per_task / 60) * calc.task_frequency_per_month * calc.primary_employee_hourly_rate;
      
      // Initialize total monthly manual cost with primary employee cost  
      calc.total_monthly_manual_cost = calc.monthly_time_cost;
      
      // Calculate additional people costs if data provided
      calc.additional_people_cost = 0;
      if (data.additional_people_time_per_task && data.additional_people_average_hourly_rate) {
        const additionalTimePerTask = parseFloat(data.additional_people_time_per_task);
        const additionalHourlyRate = parseFloat(data.additional_people_average_hourly_rate);
        calc.additional_people_cost = (additionalTimePerTask / 60) * calc.task_frequency_per_month * additionalHourlyRate;
        calc.monthly_time_cost += calc.additional_people_cost;
        calc.total_monthly_manual_cost += calc.additional_people_cost;
      }
    }
    
    // Process additional people costs from form structure
    if (calc.task_frequency_per_month) {
      let additionalPeopleCost = 0;
      const additionalPeople = data.additionalPeople || [];
      if (Array.isArray(additionalPeople)) {
        additionalPeople.forEach((person: any) => {
          const personTime = person.timePerTask;
          const personRate = person.hourlyRate;
          
          if (personTime && personRate) {
            const personMinutes = parseTimeToMinutes(personTime.toString());
            const personHourlyRate = parseFloat(personRate.toString().replace(/[$\/hour]/g, ''));
            const personMonthlyTime = (personMinutes / 60) * calc.task_frequency_per_month!;
            const personMonthlyCost = personMonthlyTime * personHourlyRate;
            additionalPeopleCost += personMonthlyCost;
            
            console.log(`Additional person: ${personMinutes} min/task * ${calc.task_frequency_per_month} tasks * $${personHourlyRate}/hr = $${personMonthlyCost.toFixed(2)}/month`);
          }
        });
      }
      
      if (additionalPeopleCost > 0) {
        calc.additional_people_cost = additionalPeopleCost;
        calc.total_monthly_manual_cost = (calc.total_monthly_manual_cost || 0) + additionalPeopleCost;
        console.log(`Added additional people cost: $${additionalPeopleCost.toFixed(2)}/month`);
      }
    }
    
    // Phase 1: Quantify the Problem - Measure Manual Risk (from conversational responses)
    const errorFrequencyField = data.errorFrequency || data.error_frequency;
    const fixingErrorsField = data.fixingErrors || data.fixing_errors;
    
    if (errorFrequencyField && fixingErrorsField && calc.task_frequency_per_month && calc.primary_employee_hourly_rate) {
      // Enhanced percentage conversion for natural language expressions
      const errorFreq = errorFrequencyField.toLowerCase();
      console.log(`Processing error frequency: "${errorFrequencyField}"`);
      
      // Initialize to ensure it's always set
      calc.error_rate_percent = undefined;
      
      // Direct percentage match
      const percentMatch = errorFreq.match(/(\d+(?:\.\d+)?)%/);
      if (percentMatch) {
        calc.error_rate_percent = parseFloat(percentMatch[1]);
        console.log(`✅ Percentage match: ${calc.error_rate_percent}%`);
      }
      // Fraction expressions (X out of Y)
      else if (errorFreq.includes('out of')) {
        const fractionMatch = errorFreq.match(/(\d+)\s*out\s*of\s*(\d+)/);
        if (fractionMatch) {
          const numerator = parseFloat(fractionMatch[1]);
          const denominator = parseFloat(fractionMatch[2]);
          calc.error_rate_percent = (numerator / denominator) * 100;
          console.log(`✅ Fraction conversion: ${numerator}/${denominator} = ${calc.error_rate_percent}%`);
        }
      }
      // General ratios (X in Y) - including "in every" - FIXED REGEX
      else if (errorFreq.includes(' in every ') || errorFreq.includes(' in ')) {
        // More comprehensive regex to handle various formats
        const ratioMatch = errorFreq.match(/(\d+)\s*in\s*(?:every\s*)?(\d+)/i) || 
                          errorFreq.match(/(\d+)\s*out\s*of\s*every\s*(\d+)/i);
        if (ratioMatch) {
          const numerator = parseFloat(ratioMatch[1]);
          const denominator = parseFloat(ratioMatch[2]);
          calc.error_rate_percent = (numerator / denominator) * 100;
          console.log(`✅ Ratio conversion: "${errorFreq}" -> ${numerator}/${denominator} = ${calc.error_rate_percent.toFixed(1)}%`);
        } else {
          console.log(`❌ Failed to match ratio pattern for: "${errorFreq}"`);
        }
      }
      // Specific common ratios
      else if (errorFreq.includes('1 in 10') || errorFreq.includes('1 in every 10')) {
        calc.error_rate_percent = 10;
        console.log(`✅ Specific ratio: 1 in 10 = 10%`);
      } else if (errorFreq.includes('1 in 20') || errorFreq.includes('1 in every 20')) {
        calc.error_rate_percent = 5;
        console.log(`✅ Specific ratio: 1 in 20 = 5%`);
      } else if (errorFreq.includes('1 in 5') || errorFreq.includes('1 in every 5')) {
        calc.error_rate_percent = 20;
        console.log(`✅ Specific ratio: 1 in 5 = 20%`);
      } else if (errorFreq.includes('1 in 100')) {
        calc.error_rate_percent = 1;
        console.log(`✅ Specific ratio: 1 in 100 = 1%`);
      }
      // Frequency expressions
      else if (errorFreq.includes('half') || errorFreq.includes('50%')) {
        calc.error_rate_percent = 50;
        console.log(`✅ Frequency: half = 50%`);
      } else if (errorFreq.includes('quarter') || errorFreq.includes('25%')) {
        calc.error_rate_percent = 25;
        console.log(`✅ Frequency: quarter = 25%`);
      } else if (errorFreq.includes('third') || errorFreq.includes('33%')) {
        calc.error_rate_percent = 33;
        console.log(`✅ Frequency: third = 33%`);
      }
      // Descriptive expressions
      else if (errorFreq.includes('almost never') || errorFreq.includes('very rarely')) {
        calc.error_rate_percent = 1;
        console.log(`✅ Descriptive: very rare = 1%`);
      } else if (errorFreq.includes('rarely') || errorFreq.includes('uncommon') || errorFreq.includes('seldom')) {
        calc.error_rate_percent = 2;
        console.log(`✅ Descriptive: rare = 2%`);
      } else if (errorFreq.includes('sometimes') || errorFreq.includes('occasionally')) {
        calc.error_rate_percent = 8;
        console.log(`✅ Descriptive: sometimes = 8%`);
      } else if (errorFreq.includes('often') || errorFreq.includes('frequent') || errorFreq.includes('pretty often')) {
        calc.error_rate_percent = 15;
        console.log(`✅ Descriptive: often = 15%`);
      } else if (errorFreq.includes('very often') || errorFreq.includes('most of the time')) {
        calc.error_rate_percent = 70;
        console.log(`✅ Descriptive: very often = 70%`);
      } else if (errorFreq.includes('always') || errorFreq.includes('every time')) {
        calc.error_rate_percent = 100;
        console.log(`✅ Descriptive: always = 100%`);
      } else {
        calc.error_rate_percent = 8; // Default reasonable estimate
        console.log(`⚠️ Using default: 8% for "${errorFreq}"`);
      }
      
      // Extract rework time from conversational description (prioritize numbers)
      const fixingTime = fixingErrorsField.toLowerCase();
      const numberMatch = fixingTime.match(/(\d+)/);
      
      if (numberMatch) {
        calc.rework_time_per_error = parseInt(numberMatch[1]);
      } else if (fixingTime.includes('quick')) {
        calc.rework_time_per_error = 5;
      } else if (fixingTime.includes('half hour')) {
        calc.rework_time_per_error = 30;
      } else if (fixingTime.includes('hour') && !fixingTime.includes('minutes')) {
        calc.rework_time_per_error = 60;
      } else if (fixingTime.includes('quarter')) {
        calc.rework_time_per_error = 15;
      } else {
        calc.rework_time_per_error = 20; // Default reasonable estimate
      }
      
      // Estimate financial impact from error impact description
      const errorImpactField = data.errorImpact || data.error_impact;
      const errorImpact = errorImpactField ? errorImpactField.toLowerCase() : '';
      let estimatedFinancialLoss = 0;
      if (calc.monthly_time_cost && (errorImpact.includes('revenue') || errorImpact.includes('billing') || errorImpact.includes('lost'))) {
        estimatedFinancialLoss = calc.monthly_time_cost * 0.1; // 10% of time cost as financial impact
      } else if (calc.monthly_time_cost && (errorImpact.includes('overtime') || errorImpact.includes('extra work'))) {
        estimatedFinancialLoss = calc.monthly_time_cost * 0.05; // 5% additional cost
      }
      
      calc.direct_financial_loss_per_month = estimatedFinancialLoss;
      const effectiveHourlyRate = calc.primary_employee_hourly_rate;
      calc.monthly_rework_cost = (calc.task_frequency_per_month * ((calc.error_rate_percent || 0) / 100)) * 
                                 (calc.rework_time_per_error / 60) * effectiveHourlyRate;
      calc.total_monthly_risk_cost = calc.monthly_rework_cost + calc.direct_financial_loss_per_month;
    }
    
    // Phase 2: Define the Solution - Project the Investment (form fields)
    const implementationTimeField = data.implementationTime || data.implementation_time || data.dev_time_hours;
    const implementationRateField = data.implementationRate || data.implementation_rate || data.dev_hourly_rate;
    const developmentCostField = data.developmentCost || data.implementationCost || data.dev_time_hours;
    
    // Calculate investment from time and rate
    if (implementationTimeField && implementationRateField) {
      // Use the same time parsing logic as for manual tasks
      const timeInput = implementationTimeField.toString().toLowerCase();
      const timeUnit = data.implementationTimeUnit || data.implementationUnit || 'hours';
      let minutes = 0;
      
      // Parse implementation time with unit support
      const hourMatch = timeInput.match(/(\d+(?:\.\d+)?)\s*hour/);
      const minuteMatch = timeInput.match(/(\d+(?:\.\d+)?)\s*minute/);
      const numberOnlyMatch = timeInput.match(/^(\d+(?:\.\d+)?)$/);
      
      if (hourMatch && minuteMatch) {
        minutes = parseFloat(hourMatch[1]) * 60 + parseFloat(minuteMatch[1]);
      } else if (hourMatch) {
        minutes = parseFloat(hourMatch[1]) * 60;
      } else if (minuteMatch) {
        minutes = parseFloat(minuteMatch[1]);
      } else if (numberOnlyMatch) {
        const timeValue = parseFloat(numberOnlyMatch[1]);
        console.log(`🕐 Implementation time parsing: value=${timeValue}, unit="${timeUnit}"`);
        if (timeUnit && timeUnit.toLowerCase().includes('hour')) {
          minutes = timeValue * 60;
          console.log(`✅ Implementation: Converted ${timeValue} hours to ${minutes} minutes`);
        } else {
          minutes = timeValue; // Default to minutes
          console.log(`✅ Implementation: Using ${timeValue} as minutes directly`);
        }
      }
      
      const timeHours = minutes / 60;
      const rate = parseFloat(implementationRateField.toString().replace(/[$\/hour]/g, ''));
      calc.one_time_investment_cost = timeHours * rate;
      console.log(`Implementation cost: ${timeHours}h × $${rate}/h = $${calc.one_time_investment_cost}`);
    }
    // Or parse direct development cost
    else if (developmentCostField) {
      // Parse development cost from various formats
      const devCostString = developmentCostField.toString().replace(/[$,]/g, '');
      calc.one_time_investment_cost = parseFloat(devCostString) || 0;
      
      // Add one-time costs
      const oneTimeCosts = data.oneTimeCosts || [];
      if (Array.isArray(oneTimeCosts)) {
        let totalOneTimeCosts = 0;
        oneTimeCosts.forEach((cost: any) => {
          if (cost.cost) {
            totalOneTimeCosts += parseFloat(cost.cost.toString().replace(/[$,]/g, ''));
          }
        });
        calc.one_time_investment_cost += totalOneTimeCosts;
      }
    }
    
    // Handle case where dev time is provided but investment cost is not calculated
    if (!calc.one_time_investment_cost && data.dev_time_hours && data.dev_hourly_rate) {
      const devHours = parseFloat(data.dev_time_hours);
      const devRate = parseFloat(data.dev_hourly_rate);
      const toolingCosts = data.one_time_tooling_costs ? parseFloat(data.one_time_tooling_costs) : 0;
      calc.one_time_investment_cost = (devHours * devRate) + toolingCosts;
    }
    
    // Phase 2: Define the Solution - Handle upfront investment
    if (data.upfront_investment) {
      calc.one_time_investment_cost = parseFloat(data.upfront_investment);
    }
    
    // Phase 2: Define the Solution - Account for Ongoing Costs (form fields)
    const maintenanceTimeField = data.maintenanceTimeHours || data.maintenanceTime || data.monthly_maintenance_hours;
    const maintenanceRateField = data.primaryPersonRate || data.maintenancePersonRate || data.dev_hourly_rate;
    
    let totalMonthlyCost = 0;
    
    // Calculate maintenance costs using developer/implementation rate
    if (maintenanceTimeField) {
      // Parse maintenance time as numeric hours directly (from form input)
      const maintenanceHours = parseFloat(maintenanceTimeField.toString());
      // Use implementation rate (developer rate) instead of primary person rate for maintenance
      const developerRate = data.implementationRate || data.implementation_rate || data.dev_hourly_rate;
      if (developerRate) {
        const maintenanceRate = parseFloat(developerRate.toString().replace(/[$\/hour]/g, ''));
        const maintenanceMonthlyCost = maintenanceHours * maintenanceRate;
        totalMonthlyCost += maintenanceMonthlyCost;
        console.log(`Maintenance cost: ${maintenanceHours}h × $${maintenanceRate}/h (developer rate) = $${maintenanceMonthlyCost}/month`);
      } else if (maintenanceRateField) {
        // Fallback to provided maintenance rate if no developer rate available
        const maintenanceRate = parseFloat(maintenanceRateField.toString().replace(/[$\/hour]/g, ''));
        const maintenanceMonthlyCost = maintenanceHours * maintenanceRate;
        totalMonthlyCost += maintenanceMonthlyCost;
        console.log(`Maintenance cost: ${maintenanceHours}h × $${maintenanceRate}/h = $${maintenanceMonthlyCost}/month`);
      }
    }
    
    // Add direct ongoing cost field from form
    if (data.ongoingCost) {
      const ongoingCostValue = parseFloat(data.ongoingCost.toString().replace(/[$,]/g, '')) || 0;
      const frequency = data.ongoingCostFrequency || 'monthly';
      
      if (frequency === 'annually') {
        totalMonthlyCost += ongoingCostValue / 12;
      } else {
        totalMonthlyCost += ongoingCostValue;
      }
    }
    
    // Add ongoing costs from form
    const ongoingCosts = data.ongoingCosts || [];
    if (Array.isArray(ongoingCosts)) {
      ongoingCosts.forEach((cost: any) => {
        if (cost.cost && cost.frequency) {
          const costAmount = parseFloat(cost.cost.toString().replace(/[$,]/g, ''));
          
          // Convert to monthly
          switch (cost.frequency) {
            case 'annually':
              totalMonthlyCost += costAmount / 12;
              break;
            case 'quarterly':
              totalMonthlyCost += costAmount / 3;
              break;
            case 'monthly':
            default:
              totalMonthlyCost += costAmount;
              break;
          }
        }
      });
    }
    
    calc.monthly_automation_cost = totalMonthlyCost;
    
    if (data.ongoing_monthly_costs) {
      calc.monthly_automation_cost = parseFloat(data.ongoing_monthly_costs);
    } else if (data.monthly_maintenance_hours && calc.dev_hourly_rate) {
      calc.monthly_maintenance_hours = parseFloat(data.monthly_maintenance_hours);
      const maintenanceCost = calc.monthly_maintenance_hours * calc.dev_hourly_rate;
      
      // Calculate total monthly costs from ongoing services description
      let estimatedMonthlyCosts = 0;
      if (data.ongoing_services_needed) {
        const services = data.ongoing_services_needed.toLowerCase();
        // Extract numerical values and estimate costs
        const numbers = services.match(/\$?(\d+)/g);
        if (numbers) {
          estimatedMonthlyCosts = numbers.reduce((sum: number, num: string) => sum + parseInt(num.replace('$', '')), 0);
        } else {
          // Provide reasonable estimates based on service types mentioned
          if (services.includes('platform') || services.includes('subscription')) estimatedMonthlyCosts += 100;
          if (services.includes('api') || services.includes('usage')) estimatedMonthlyCosts += 50;
          if (services.includes('storage') || services.includes('cloud')) estimatedMonthlyCosts += 25;
          if (services.includes('sms') || services.includes('email')) estimatedMonthlyCosts += 30;
        }
      }
      
      calc.total_monthly_automation_costs = estimatedMonthlyCosts;
      calc.monthly_automation_cost = maintenanceCost + estimatedMonthlyCosts;
    }
    
    // Phase 2: Define the Solution - Account for Automation Costs (new format)
    if (data.platform_costs || data.maintenance_hours || data.additional_monthly_costs || data.automation_cost) {
      let automationTotal = 0;
      
      // Platform costs
      if (data.platform_costs && !isNaN(parseFloat(data.platform_costs))) {
        const platformCost = parseFloat(data.platform_costs);
        automationTotal += platformCost;
        console.log(`Platform costs: $${platformCost}`);
      }
      
      // Maintenance costs
      if (data.maintenance_hours && data.maintenance_hourly_rate) {
        const hours = parseFloat(data.maintenance_hours);
        const rate = parseFloat(data.maintenance_hourly_rate);
        if (!isNaN(hours) && !isNaN(rate)) {
          const maintenanceCost = hours * rate;
          automationTotal += maintenanceCost;
          console.log(`Maintenance costs: ${hours}h × $${rate} = $${maintenanceCost}`);
        }
      }
      
      // Additional monthly costs
      if (data.additional_monthly_costs && !isNaN(parseFloat(data.additional_monthly_costs))) {
        const additionalCost = parseFloat(data.additional_monthly_costs);
        automationTotal += additionalCost;
        console.log(`Additional costs: $${additionalCost}`);
      }
      
      // Direct automation cost (from form interface)
      if (data.automation_cost && !isNaN(parseFloat(data.automation_cost.toString().replace(/[$\/month]/g, '')))) {
        const autoCost = parseFloat(data.automation_cost.toString().replace(/[$\/month]/g, ''));
        automationTotal += autoCost;
        console.log(`Automation cost: $${autoCost}`);
      }
      
      calc.monthly_automation_cost = automationTotal;
      console.log(`✅ Total monthly automation cost: $${calc.monthly_automation_cost}`);
    }
    
    // Phase 2: Handle development cost calculation if not already set
    if (!calc.one_time_investment_cost && data.development_hours && data.development_hourly_rate) {
      const developmentCost = parseFloat(data.development_hours) * parseFloat(data.development_hourly_rate);
      let totalInvestment = developmentCost;
      
      if (data.other_upfront_costs && !isNaN(parseFloat(data.other_upfront_costs))) {
        totalInvestment += parseFloat(data.other_upfront_costs);
      }
      
      calc.one_time_investment_cost = totalInvestment;
      console.log(`✅ Investment calculation: Development($${developmentCost}) + Other($${data.other_upfront_costs || 0}) = $${totalInvestment}`);
    }

    // Phase 3: Realize the IMPACT - Calculate Net Savings
    // Update total monthly manual cost if we have either time cost or risk cost
    if (calc.monthly_time_cost !== undefined || calc.total_monthly_risk_cost !== undefined) {
      const timeCost = calc.monthly_time_cost || 0;
      const riskCost = calc.total_monthly_risk_cost || 0;
      calc.total_monthly_manual_cost = timeCost + riskCost;
      
      // Calculate savings even if no automation cost provided yet
      const automationCost = calc.monthly_automation_cost || 0;
      calc.net_monthly_savings = calc.total_monthly_manual_cost - automationCost;
      calc.annual_savings = calc.net_monthly_savings * 12;
      
      // Calculate ROI metrics if we have savings
      if (calc.net_monthly_savings > 0) {
        // Fix divide by zero and ensure proper calculation
        if (calc.one_time_investment_cost && calc.one_time_investment_cost > 0) {
          calc.payback_period_months = calc.one_time_investment_cost / calc.net_monthly_savings;
          calc.first_year_roi_percent = ((calc.annual_savings - calc.one_time_investment_cost) / calc.one_time_investment_cost) * 100;
          console.log(`✅ ROI calculation: Investment($${calc.one_time_investment_cost}) vs Annual($${calc.annual_savings}) = ${calc.first_year_roi_percent.toFixed(0)}%`);
        } else {
          // If no upfront cost, show immediate ROI
          calc.payback_period_months = 0;
          calc.first_year_roi_percent = 999; // Effectively infinite ROI
          console.log(`⚠️ No investment cost provided, defaulting to 999% ROI`);
        }
      }
    }
    
    // Round all currency values to 2 decimal places
    const currencyFields = [
      'manual_time_per_task',
      'primary_employee_hourly_rate', 
      'monthly_time_cost',
      'additional_people_cost', 
      'total_monthly_manual_cost',
      'monthly_rework_cost',
      'direct_financial_loss_per_month',
      'total_monthly_risk_cost',
      'one_time_investment_cost',
      'monthly_automation_cost',
      'net_monthly_savings',
      'annual_savings'
    ];
    
    currencyFields.forEach(field => {
      if (calc[field as keyof typeof calc] !== undefined && calc[field as keyof typeof calc] !== null) {
        (calc as any)[field] = Math.round((calc as any)[field] * 100) / 100;
      }
    });
    
    // Round percentage fields to 1 decimal place
    if (calc.first_year_roi_percent !== undefined && calc.first_year_roi_percent !== null && calc.first_year_roi_percent < 999) {
      calc.first_year_roi_percent = Math.round(calc.first_year_roi_percent * 10) / 10;
    }
    
    // Round payback period to 2 decimal places  
    if (calc.payback_period_months !== undefined && calc.payback_period_months !== null) {
      calc.payback_period_months = Math.round(calc.payback_period_months * 100) / 100;
    }
    
    return calc;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Create new interview
  app.post("/api/interviews", async (req, res) => {
    try {
      const validated = insertInterviewSchema.parse(req.body);
      const interview = await storage.createInterview(validated);
      res.json(interview);
    } catch (error) {
      res.status(400).json({ message: "Invalid interview data" });
    }
  });

  // Get interview by ID
  app.get("/api/interviews/:id", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }
      res.json(interview);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve interview" });
    }
  });

  // AI-powered chat response
  app.post("/api/interviews/:id/chat", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      if (!interview) {
        return res.status(404).json({ error: "Interview not found" });
      }

      const { currentStep, currentQuestion, userResponse, questionId } = req.body;
      
      // Map question IDs to expected data types for input validation
      const questionDataTypes: Record<string, string> = {
        'manual_time_per_task': 'time_hours',
        'task_frequency_per_month': 'frequency',
        'primary_employee_hourly_rate': 'number',
        'additional_people_time_per_task': 'time_hours', 
        'additional_people_average_hourly_rate': 'number',
        'error_frequency': 'percentage',
        'rework_time_per_error': 'time_hours',
        'direct_financial_loss_per_month': 'number',
        'dev_time_hours': 'time_hours',
        'dev_hourly_rate': 'number',
        'one_time_tooling_costs': 'number',
        'monthly_maintenance_hours': 'time_hours'
      };
      
      const aiResponse = await AIService.generateResponse({
        currentStep,
        currentQuestion,
        userResponse,
        processDescription: (interview.responses as any)?.process_description,
        allResponses: interview.responses as Record<string, string>,
        calculations: interview.calculations,
        expectedDataType: questionDataTypes[questionId]
      });

      res.json(aiResponse);
    } catch (error) {
      console.error("Error generating AI response:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update interview with new response (with concurrency protection)
  const updateLocks = new Map<string, Promise<any>>();
  
  app.patch("/api/interviews/:id", async (req, res) => {
    try {
      const interviewId = req.params.id;
      
      // Prevent concurrent updates to the same interview
      if (updateLocks.has(interviewId)) {
        await updateLocks.get(interviewId);
      }
      
      const updatePromise = (async () => {
        const { response, currentPhase, currentStep } = req.body;
        const interview = await storage.getInterview(interviewId);
        
        if (!interview) {
          return res.status(404).json({ message: "Interview not found" });
        }
        
        console.log('🔍 PATCH Route hit - body keys:', Object.keys(req.body));
        console.log('🔍 response param:', !!response);
        console.log('🔍 req.body.responses:', !!req.body.responses);
        console.log('🔍 req.body.calculations:', !!req.body.calculations);
        
        let updates: any = {};
        
        // Direct calculations override
        if (req.body.calculations) {
          console.log('🔍 Taking direct calculation override path');
          updates = {
            calculations: req.body.calculations,
            currentPhase: currentPhase || interview.currentPhase,
            currentStep: currentStep || interview.currentStep
          };
        }
        // Handle single response
        else if (response && !req.body.responses) {
          console.log('🔍 Taking single response path');
          const updatedResponses = {
            ...(interview.responses as any || {}),
            ...response
          };
          
          updates = {
            responses: updatedResponses,
            currentPhase: currentPhase || interview.currentPhase,
            currentStep: currentStep || interview.currentStep
          };
          
          // Recalculate if we have enough data
          console.log('🔍 Taking recalculation path');
          const calculationResult = IMPACTCalculator.calculate(updatedResponses);
          if (Object.keys(calculationResult).length > 0) {
            updates.calculations = calculationResult;
          }
          
          // Generate process name if missing
          if (!interview.processName) {
            const processName = await AIService.generateProcessName(
              updatedResponses.process_description || 
              updatedResponses.processDescription ||
              updatedResponses.processSteps ||
              'Automation Process'
            );
            console.log('✨ Generated process name in PATCH route:', processName);
            updates.processName = processName;
          }
        }
        // Handle bulk responses
        else if (req.body.responses) {
          console.log('🔍 Taking bulk responses path');
          const updatedResponses = {
            ...(interview.responses as any || {}),
            ...req.body.responses
          };
          
          updates = {
            responses: updatedResponses,
            currentPhase: currentPhase || interview.currentPhase,
            currentStep: currentStep || interview.currentStep
          };
          
          // Recalculate with updated responses
          const calculationResult = IMPACTCalculator.calculate(updatedResponses);
          if (Object.keys(calculationResult).length > 0) {
            updates.calculations = calculationResult;
          }
        }
        
        const updated = await storage.updateInterview(interviewId, updates);
        return res.json(updated);
      })();
      
      updateLocks.set(interviewId, updatePromise);
      await updatePromise;
      updateLocks.delete(interviewId);
      
    } catch (error) {
      console.error("Error updating interview:", error);
      res.status(500).json({ message: "Failed to update interview" });
    }
  });

  // Calculate business case metrics (for direct calculation requests)
  app.post('/api/interviews/:id/calculate', async (req, res) => {
    try {
      const interviewId = req.params.id;
      const data = req.body;

      console.log('🧮 Calculate route called for interview:', interviewId);
      console.log('🧮 Request body keys:', Object.keys(data || {}));
      
      if (!data || Object.keys(data).length === 0) {
        console.log('❌ No data provided for calculation');
        return res.status(400).json({ error: 'No calculation data provided' });
      }

      // Get updated calculations - handle both direct data and responses wrapper
      const calculationData = data.responses || data;
      const calculations = IMPACTCalculator.calculate(calculationData);
      console.log('✅ Calculations completed:', Object.keys(calculations));
      
      // Generate AI process name if processDescription is provided
      const interview = await storage.getInterview(interviewId);
      let processName = interview?.processName;
      
      if (calculationData.processDescription && (!processName || processName === "")) {
        try {
          processName = await AIService.generateProcessName(calculationData.processDescription);
          console.log('✨ Generated process name in calculate route:', processName);
        } catch (error) {
          console.error('Process name generation failed in calculate route:', error);
          processName = AIService.extractProcessName(calculationData.processDescription);
        }
      }
      
      // Store updated responses and calculations
      const updatedInterview = await storage.updateInterview(interviewId, {
        responses: calculationData,
        calculations,
        processName: processName || interview?.processName
      });

      res.json({ 
        success: true, 
        calculations,
        interview: updatedInterview
      });
    } catch (error: any) {
      console.error('Calculation error:', error);
      console.error('Error stack:', error.stack);
      res.status(500).json({ error: 'Failed to calculate business metrics', details: error.message });
    }
  });

  // AI Review endpoint for form-based interface
  app.post('/api/interviews/:id/ai-review', async (req, res) => {
    try {
      const interviewId = req.params.id;
      const { userResponse } = req.body;
      
      const interview = await storage.getInterview(interviewId);
      if (!interview) {
        return res.status(404).json({ error: 'Interview not found' });
      }

      // Sample clarification questions
      const clarificationQuestions = [
        "Could you provide more detail about the error rate? For example, what percentage of tasks need to be redone or corrected?",
        "Regarding the implementation time - is this the time to build the automation, or does it include testing and deployment?",
        "For the maintenance cost, does this include monitoring, updates, and ongoing support?",
        "When you mention additional people involved, could you specify their roles and typical time contribution?",
        "Are there any compliance or security requirements that might affect the automation approach?",
        "What's the typical cost impact when errors occur in this process?"
      ];

      if (userResponse) {
        // Use AI service to analyze response clarity
        const clarityAnalysis = AIService.analyzeResponseClarity('review', userResponse, 'general');
        
        if (!clarityAnalysis.isValid) {
          return res.json({
            needsClarification: true,
            clarificationQuestion: clarityAnalysis.reaskQuestion || "Could you provide a bit more detail?"
          });
        } else {
          return res.json({
            needsClarification: false,
            complete: true
          });
        }
      } else {
        // Initial review
        const responses = interview.responses || {};
        const missingInfo = [];
        
        if (!(responses as any).errorFrequency) missingInfo.push('error rate');
        if (!(responses as any).commonErrors && !(responses as any).errorImpact) missingInfo.push('risk assessment');
        if (!(responses as any).ongoingCost) missingInfo.push('ongoing maintenance costs');
        
        if (missingInfo.length > 0) {
          const question = `I notice we could use more detail on ${missingInfo[0]}. ${clarificationQuestions[0]}`;
          return res.json({
            questions: [question]
          });
        } else {
          return res.json({
            questions: [],
            complete: true
          });
        }
      }
    } catch (error) {
      console.error('AI Review error:', error);
      res.status(500).json({ error: 'Failed to process AI review' });
    }
  });

  // Complete interview
  app.patch("/api/interviews/:id/complete", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      const updatedInterview = await storage.updateInterview(req.params.id, {
        isComplete: 1,
        updatedAt: new Date()
      });
      
      res.json(updatedInterview);
    } catch (error) {
      res.status(500).json({ message: "Failed to complete interview" });
    }
  });

  // Generate business case narrative
  app.post("/api/interviews/:id/narrative", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      const calc = interview.calculations as Calculations;
      const responses = interview.responses as any;
      const userIntent = interview.userIntent;
      
      // Generate appropriate narrative based on user intent
      if (userIntent === 'case_study') {
        // Generate case study narrative (past tense, completed project)
        const caseStudy = await AIService.generateCaseStudyNarrative({
          responses,
          calculations: calc
        });
        
        // Convert case study format to narrative format for consistency
        const narrative = {
          executiveSummary: caseStudy.executiveSummary,
          currentStateAnalysis: `${caseStudy.challenge.situation} ${caseStudy.challenge.problems}`,
          proposedSolution: `${caseStudy.solution.deployment} ${caseStudy.solution.operation}`,
          financialImpact: `${caseStudy.results.savings} ${caseStudy.results.roi}`,
          recommendations: caseStudy.lessons
        };
        
        res.json({ narrative, calculations: calc });
      } else {
        // Generate proposal narrative (future tense, planned project)
        const narrative = await AIService.rewriteBusinessNarrative({
          userIntent,
          responses,
          calculations: calc
        });
        
        res.json({ narrative, calculations: calc });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to generate narrative" });
    }
  });

  // Generate case study from proposal
  app.post("/api/interviews/:id/case-study", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      const calc = interview.calculations as Calculations;
      const responses = interview.responses as any;
      
      // Generate case study narrative (past tense)
      const caseStudy = await AIService.generateCaseStudyNarrative({
        responses,
        calculations: calc
      });
      
      res.json({ caseStudy });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate case study" });
    }
  });

  // Legacy narrative generation (for backward compatibility)
  app.post("/api/interviews/:id/narrative-legacy", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      const calc = interview.calculations as Calculations;
      const responses = interview.responses as any;
      const userIntent = interview.userIntent;
      
      // Generate basic narrative with some rewriting (legacy mode)
      const processName = responses.process_description ? 
        responses.process_description.toLowerCase().replace(/[^\w\s]/g, '') : "manual process";
      
      // Professional rewrite of process steps
      const processSteps = responses.process_steps ? 
        responses.process_steps.toLowerCase()
          .replace(/^\d+\.\s*/, '') // Remove numbering
          .replace(/,\s*\d+\.\s*/g, ', then ') // Replace numbered steps
          .replace(/\s+/g, ' ')
          .trim() : "multiple coordinated manual steps";
      
      // Professional rewrite of error types
      const errorTypes = responses.common_errors ? 
        responses.common_errors.toLowerCase()
          .replace(/typos?/gi, 'data entry errors')
          .replace(/wrong\s+/gi, 'incorrect ')
          .replace(/forgetting/gi, 'omitting required steps such as')
          .replace(/mistakes?/gi, 'process deviations') : "process inconsistencies and quality issues";
      
      // Professional rewrite of error discovery
      const errorDiscovery = responses.error_discovery ? 
        responses.error_discovery.toLowerCase()
          .replace(/user calls?/gi, 'stakeholders report issues')
          .replace(/client complains?/gi, 'customer feedback indicates problems')
          .replace(/audit reveals?/gi, 'systematic reviews identify') : "issues are identified through various channels";
      
      // Professional rewrite of error impacts  
      const errorImpacts = responses.error_impact ? 
        responses.error_impact.toLowerCase()
          .replace(/upset\s+/gi, 'dissatisfied ')
          .replace(/lost\s+billable\s+time/gi, 'reduced operational efficiency')
          .replace(/work\s+overtime/gi, 'require additional resource allocation') : "operational disruptions and stakeholder dissatisfaction";
      
      // Professional rewrite of automation approach
      const automationApproach = responses.automation_approach ? 
        responses.automation_approach.toLowerCase()
          .replace(/form\s+submission\s+triggers?/gi, 'form-based workflow initiation')
          .replace(/api\s+calls?/gi, 'programmatic integration')
          .replace(/scheduled\s+to\s+run/gi, 'automated execution on a') : "systematic automated processing";
      
      // Professional rewrite of customer interaction improvements
      const customerInteraction = responses.customer_interaction ? 
        responses.customer_interaction.toLowerCase()
          .replace(/self-service\s+portal/gi, 'customer self-service capabilities')
          .replace(/eliminates\s+phone\s+calls?/gi, 'reduces manual communication overhead')
          .replace(/automatic\s+notifications?/gi, 'proactive status communications') : "";
      
      // Professional rewrite of ongoing services
      const ongoingServices = responses.ongoing_services_needed ? 
        responses.ongoing_services_needed.toLowerCase()
          .replace(/platform\s+subscription/gi, 'automation platform licensing')
          .replace(/api\s+usage\s+fees?/gi, 'per-transaction service costs')
          .replace(/cloud\s+storage/gi, 'cloud infrastructure resources') : "operational service dependencies";
      
      let narrative = {};
      
      if (userIntent === 'proposal') {
        narrative = {
          title: `IMPACT Business Case: ${processName.charAt(0).toUpperCase() + processName.slice(1)} Automation`,
          executiveSummary: `This business case analyzes the automation opportunity for ${processName}, which currently costs $${calc.total_monthly_manual_cost?.toFixed(0)} monthly through direct labor and risk-related expenses. The proposed automation will deliver $${calc.net_monthly_savings?.toFixed(0)} in monthly savings with a payback period of ${calc.payback_period_months?.toFixed(1)} months.`,
          
          currentState: {
            title: "Current Manual Process Analysis",
            process: `The organization currently manages ${processName} through a labor-intensive workflow that demands significant human oversight and intervention. This complex process involves ${processSteps.toLowerCase()}, requiring an average of ${calc.manual_time_per_task || 0} minutes of concentrated effort per execution. The process occurs ${calc.task_frequency_per_month || 0} times monthly, consuming ${(((calc.manual_time_per_task || 0) * (calc.task_frequency_per_month || 0)) / 60).toFixed(1)} hours of skilled resources that could otherwise contribute to strategic business initiatives and revenue-generating activities.`,
            costs: `The current manual approach carries substantial financial implications, with direct labor costs reaching $${calc.monthly_time_cost?.toFixed(0)} monthly. This calculation reflects a fully-loaded hourly rate of $${calc.primary_employee_hourly_rate} for primary process execution${calc.additional_people_cost ? `, plus $${calc.additional_people_cost?.toFixed(0)} monthly for essential supporting roles and collaborative activities` : ''}. Beyond the immediate salary impact, this manual dependency prevents the organization from scaling efficiently and limits workforce deployment flexibility.`,
            risks: `Manual process execution introduces significant operational vulnerabilities that extend far beyond direct labor costs. Quality control challenges manifest as ${errorTypes.toLowerCase()}, occurring in approximately ${calc.error_rate_percent}% of all process instances. These quality issues typically surface when ${errorDiscovery.toLowerCase()}, triggering an average of ${calc.rework_time_per_error} minutes of unscheduled corrective work. The ripple effects include ${errorImpacts.toLowerCase()}, which collectively generate $${calc.total_monthly_risk_cost?.toFixed(0)} monthly in secondary costs through reduced operational efficiency, customer relationship management, and organizational credibility impact.`,
            totalCost: `The total cost of manual process maintenance reaches $${calc.total_monthly_manual_cost?.toFixed(0)} monthly, translating to $${((calc.total_monthly_manual_cost || 0) * 12).toFixed(0)} in annual operational expenses. This substantial recurring investment, coupled with the inherent scalability limitations and quality risks, creates a compelling business case for strategic automation initiatives.`
          },
          
          proposedSolution: {
            title: "Strategic Automation Solution",
            approach: `The recommended automation strategy centers on implementing ${automationApproach} to transform ${processName} from a manual, error-prone operation into a streamlined, reliable business capability. This technological solution will eliminate human intervention points, reduce process execution time to mere seconds, and establish consistent quality standards across all instances. ${customerInteraction ? `The automation will also enhance stakeholder experience through ${customerInteraction}, reducing friction and improving overall service delivery satisfaction.` : ''} Implementation requires ${calc.dev_time_hours || 0} hours of skilled development work, leveraging expertise valued at $${calc.dev_hourly_rate || 0}/hour to ensure robust, scalable system design.`,
            investment: `The total upfront investment encompasses $${(((calc.dev_time_hours || 0) * (calc.dev_hourly_rate || 0))).toFixed(0)} for comprehensive development, testing, and deployment activities${calc.one_time_tooling_costs ? `, complemented by $${calc.one_time_tooling_costs} in essential infrastructure, licensing, and integration costs` : ''}. This $${calc.one_time_investment_cost?.toFixed(0)} total investment represents a strategic commitment to operational transformation that will deliver measurable returns within the first year of operation.`,
            ongoing: `Post-implementation operations will require minimal human oversight, with only ${calc.monthly_maintenance_hours || 0} hours monthly dedicated to system monitoring, performance optimization, and occasional updates. The automated system will depend on ${ongoingServices}, generating predictable monthly service costs of $${calc.total_monthly_automation_costs || 0}. Combined with maintenance activities, total monthly operational expenses will reach $${calc.monthly_automation_cost?.toFixed(0)}, representing a fraction of current manual process costs while delivering superior reliability and scalability.`
          },
          
          impactAnalysis: {
            title: "Comprehensive Business Impact Assessment",
            savings: `The strategic automation initiative will generate transformational financial impact by eliminating $${calc.total_monthly_manual_cost?.toFixed(0)} in current monthly operational expenses while requiring only $${calc.monthly_automation_cost?.toFixed(0)} for automated system operations. This operational transformation delivers $${calc.net_monthly_savings?.toFixed(0)} in immediate monthly savings, representing a sustainable competitive advantage through reduced cost structure and enhanced operational efficiency.`,
            roi: `The financial returns demonstrate compelling investment attractiveness, with annual savings reaching $${calc.annual_savings?.toFixed(0)} against the $${calc.one_time_investment_cost?.toFixed(0)} initial investment. The solution achieves complete cost recovery within ${calc.payback_period_months?.toFixed(1)} months and generates a robust first-year ROI of ${calc.first_year_roi_percent?.toFixed(1)}%, positioning the organization for sustained profitability improvements in subsequent years.`,
            benefits: `The automation delivers strategic advantages extending beyond quantifiable cost savings. Quality standardization eliminates process variability and associated risks, while enhanced consistency strengthens customer confidence and reduces support overhead. The liberation of skilled personnel from routine tasks enables strategic workforce redeployment toward revenue-generating activities and innovation initiatives. Additionally, automated audit trails and compliance reporting capabilities strengthen regulatory adherence while reducing administrative burden, creating operational resilience that supports long-term business growth and scalability.`
          },
          
          recommendation: `We recommend immediate approval of this automation initiative. The compelling financial returns, combined with operational improvements and risk reduction, make this a strategic investment that will pay dividends well beyond the first year.`
        };
      } else {
        narrative = {
          title: `IMPACT Case Study: ${processName.charAt(0).toUpperCase() + processName.slice(1)} Automation Results`,
          executiveSummary: `This case study documents the successful automation of ${processName}, which eliminated $${calc.total_monthly_manual_cost?.toFixed(0)} in monthly manual costs and delivered $${calc.net_monthly_savings?.toFixed(0)} in monthly savings. The project exceeded expectations with a ${calc.payback_period_months?.toFixed(1)}-month payback period.`,
          
          challenge: {
            title: "Business Challenge",
            situation: `Prior to automation, ${processName} required ${processSteps.toLowerCase()}, consuming ${(((calc.manual_time_per_task || 0) * (calc.task_frequency_per_month || 0)) / 60).toFixed(1)} hours monthly of skilled labor at $${calc.primary_employee_hourly_rate}/hour${calc.additional_people_cost ? ` plus additional team member costs` : ''}.`,
            problems: `The manual process suffered from quality issues including ${errorTypes.toLowerCase()}. These errors were typically discovered when ${errorDiscovery.toLowerCase()}, requiring an average of ${calc.rework_time_per_error} minutes to resolve. The resulting ${errorImpacts.toLowerCase()} created additional operational burden and costs.`,
            impact: `Total monthly cost reached $${calc.total_monthly_manual_cost?.toFixed(0)}, with $${calc.monthly_time_cost?.toFixed(0)} in direct labor and $${calc.total_monthly_risk_cost?.toFixed(0)} in risk-related expenses.`
          },
          
          solution: {
            title: "Implementation Approach",
            deployment: `The automation solution was implemented using ${automationApproach} with ${calc.dev_time_hours} hours of development effort, requiring a total investment of $${calc.one_time_investment_cost?.toFixed(0)}${calc.one_time_tooling_costs ? ` including $${calc.one_time_tooling_costs} for necessary tools and infrastructure` : ''}. ${customerInteraction ? `The implementation included ${customerInteraction} to enhance the user experience.` : ''}`,
            operation: `The automated system now operates with minimal oversight, requiring only ${calc.monthly_maintenance_hours} hours monthly for monitoring and maintenance. Operations depend on ${ongoingServices}, with monthly costs of $${calc.monthly_automation_cost?.toFixed(0)} total.`
          },
          
          results: {
            title: "Measured Business Impact",
            savings: `The automation eliminated all manual processing costs while requiring only $${calc.monthly_automation_cost?.toFixed(0)} monthly for operation and maintenance. This delivered net monthly savings of $${calc.net_monthly_savings?.toFixed(0)}.`,
            roi: `The project achieved full payback in ${calc.payback_period_months?.toFixed(1)} months and delivered a first-year ROI of ${calc.first_year_roi_percent?.toFixed(1)}%. Annual savings total $${calc.annual_savings?.toFixed(0)}.`,
            benefits: `Beyond quantifiable savings, the automation eliminated quality risks, improved process consistency, freed up skilled team members for strategic work, and enhanced compliance reporting capabilities.`
          },
          
          lessons: `This successful automation demonstrates the value of systematic process analysis and ROI-driven decision making. The IMPACT framework provided clear visibility into costs, risks, and returns, enabling confident investment decisions and measurable business results.`
        };
      }
      
      res.json({ narrative, calculations: calc });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate narrative" });
    }
  });

  // Generate case study narrative for existing proposal
  app.post("/api/interviews/:id/case-study", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      const calc = interview.calculations as Calculations;
      const responses = interview.responses as any;
      
      // Generate rich narrative based on responses - rewrite user inputs professionally
      const processName = responses.process_description ? 
        responses.process_description.toLowerCase().replace(/[^\w\s]/g, '') : "manual process";
      
      // Professional rewrite of process steps
      const processSteps = responses.process_steps ? 
        responses.process_steps.toLowerCase()
          .replace(/^\d+\.\s*/, '') // Remove numbering
          .replace(/,\s*\d+\.\s*/g, ', then ') // Replace numbered steps
          .replace(/\s+/g, ' ')
          .trim() : "multiple coordinated manual steps";
      
      // Professional rewrite of error types
      const errorTypes = responses.common_errors ? 
        responses.common_errors.toLowerCase()
          .replace(/typos?/gi, 'data entry errors')
          .replace(/wrong\s+/gi, 'incorrect ')
          .replace(/forgetting/gi, 'omitting required steps such as')
          .replace(/mistakes?/gi, 'process deviations') : "process inconsistencies and quality issues";
      
      // Professional rewrite of error discovery
      const errorDiscovery = responses.error_discovery ? 
        responses.error_discovery.toLowerCase()
          .replace(/user calls?/gi, 'stakeholders report issues')
          .replace(/client complains?/gi, 'customer feedback indicates problems')
          .replace(/audit reveals?/gi, 'systematic reviews identify') : "issues are identified through various channels";
      
      // Professional rewrite of error impacts  
      const errorImpacts = responses.error_impact ? 
        responses.error_impact.toLowerCase()
          .replace(/upset\s+/gi, 'dissatisfied ')
          .replace(/lost\s+billable\s+time/gi, 'reduced operational efficiency')
          .replace(/work\s+overtime/gi, 'require additional resource allocation') : "operational disruptions and stakeholder dissatisfaction";
      
      // Professional rewrite of automation approach
      const automationApproach = responses.automation_approach ? 
        responses.automation_approach.toLowerCase()
          .replace(/form\s+submission\s+triggers?/gi, 'form-based workflow initiation')
          .replace(/api\s+calls?/gi, 'programmatic integration')
          .replace(/scheduled\s+to\s+run/gi, 'automated execution on a') : "systematic automated processing";
      
      // Professional rewrite of customer interaction improvements
      const customerInteraction = responses.customer_interaction ? 
        responses.customer_interaction.toLowerCase()
          .replace(/self-service\s+portal/gi, 'customer self-service capabilities')
          .replace(/eliminates\s+phone\s+calls?/gi, 'reduces manual communication overhead')
          .replace(/automatic\s+notifications?/gi, 'proactive status communications') : "";
      
      // Professional rewrite of ongoing services
      const ongoingServices = responses.ongoing_services_needed ? 
        responses.ongoing_services_needed.toLowerCase()
          .replace(/platform\s+subscription/gi, 'automation platform licensing')
          .replace(/api\s+usage\s+fees?/gi, 'per-transaction service costs')
          .replace(/cloud\s+storage/gi, 'cloud infrastructure resources') : "operational service dependencies";

      const caseStudy = {
        title: `IMPACT Case Study: ${processName.charAt(0).toUpperCase() + processName.slice(1)} Automation Results`,
        executiveSummary: `This case study documents the successful automation of ${processName}, which eliminated $${calc.total_monthly_manual_cost?.toFixed(0)} in monthly manual costs and delivered $${calc.net_monthly_savings?.toFixed(0)} in monthly savings. The project exceeded expectations with a ${calc.payback_period_months?.toFixed(1)}-month payback period.`,
        
        challenge: {
          title: "Business Challenge",
          situation: `Prior to automation, ${processName} required ${processSteps.toLowerCase()}, consuming ${(((calc.manual_time_per_task || 0) * (calc.task_frequency_per_month || 0)) / 60).toFixed(1)} hours monthly of skilled labor at $${calc.primary_employee_hourly_rate}/hour${calc.additional_people_cost ? ` plus additional team member costs` : ''}.`,
          problems: `The manual process suffered from quality issues including ${errorTypes.toLowerCase()}. These errors were typically discovered when ${errorDiscovery.toLowerCase()}, requiring an average of ${calc.rework_time_per_error} minutes to resolve. The resulting ${errorImpacts.toLowerCase()} created additional operational burden and costs.`,
          impact: `Total monthly cost reached $${calc.total_monthly_manual_cost?.toFixed(0)}, with $${calc.monthly_time_cost?.toFixed(0)} in direct labor and $${calc.total_monthly_risk_cost?.toFixed(0)} in risk-related expenses.`
        },
        
        solution: {
          title: "Implementation Approach",
          deployment: `The automation solution was implemented using ${automationApproach} with ${calc.dev_time_hours} hours of development effort, requiring a total investment of $${calc.one_time_investment_cost?.toFixed(0)}${calc.one_time_tooling_costs ? ` including $${calc.one_time_tooling_costs} for necessary tools and infrastructure` : ''}. ${customerInteraction ? `The implementation included ${customerInteraction} to enhance the user experience.` : ''}`,
          operation: `The automated system now operates with minimal oversight, requiring only ${calc.monthly_maintenance_hours} hours monthly for monitoring and maintenance. Operations depend on ${ongoingServices}, with monthly costs of $${calc.monthly_automation_cost?.toFixed(0)} total.`
        },
        
        results: {
          title: "Measured Business Impact",
          savings: `The automation eliminated all manual processing costs while requiring only $${calc.monthly_automation_cost?.toFixed(0)} monthly for operation and maintenance. This delivered net monthly savings of $${calc.net_monthly_savings?.toFixed(0)}.`,
          roi: `The project achieved full payback in ${calc.payback_period_months?.toFixed(1)} months and delivered a first-year ROI of ${calc.first_year_roi_percent?.toFixed(1)}%. Annual savings total $${calc.annual_savings?.toFixed(0)}.`,
          benefits: `Beyond quantifiable savings, the automation eliminated quality risks, improved process consistency, freed up skilled team members for strategic work, and enhanced compliance reporting capabilities.`
        },
        
        lessons: `This successful automation demonstrates the value of systematic process analysis and ROI-driven decision making. The IMPACT framework provided clear visibility into costs, risks, and returns, enabling confident investment decisions and measurable business results.`
      };
      
      res.json({ caseStudy });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate case study" });
    }
  });



  // Save business case and generate shareable URL
  app.post('/api/interviews/:id/share', async (req, res) => {
    try {
      const interviewId = req.params.id;
      const interview = await storage.getInterview(interviewId);
      
      if (!interview) {
        return res.status(404).json({ message: 'Interview not found' });
      }

      // Get narrative and case study if available
      const { narrative, caseStudy } = req.body;

      // Create shareable business case with random share ID
      const shareId = Math.random().toString(36).substring(2, 10).replace(/[^a-zA-Z0-9]/g, '');
      const responses = interview.responses as any;
      
      const sharedCase = await storage.saveSharedBusinessCase({
        shareId,
        title: responses?.process_description || 'Business Case Analysis',
        processDescription: responses?.process_description,
        userIntent: interview.userIntent,
        responses: interview.responses,
        calculations: interview.calculations,
        narrative: narrative || null,
        caseStudy: caseStudy || null,
      });

      // Generate shareable URL
      const shareUrl = `${req.protocol}://${req.get('host')}/share/${sharedCase.shareId}`;

      res.json({
        shareId: sharedCase.shareId,
        shareUrl,
        title: sharedCase.title,
      });
    } catch (error) {
      console.error('Error creating shareable business case:', error);
      res.status(500).json({ message: 'Failed to create shareable link' });
    }
  });

  // Retrieve shared business case
  app.get('/api/shared/:shareId', async (req, res) => {
    try {
      const { shareId } = req.params;
      const sharedCase = await storage.getSharedBusinessCase(shareId);
      
      if (!sharedCase) {
        return res.status(404).json({ message: 'Shared business case not found' });
      }

      // Check if expired (if expiration date is set)
      if (sharedCase.expiresAt && new Date() > sharedCase.expiresAt) {
        return res.status(410).json({ message: 'Shared business case has expired' });
      }

      res.json(sharedCase);
    } catch (error) {
      console.error('Error retrieving shared business case:', error);
      res.status(500).json({ message: 'Failed to retrieve shared business case' });
    }
  });

  // Version information endpoint
  app.get('/api/version', async (req, res) => {
    try {
      const versionInfo = {
        version: '2.3.0',
        date: '2025-08-04',
        title: 'Complete Invoice Processing Business Case Implementation',
        features: [
          'Created comprehensive invoice processing automation business case with real MSP data',
          'Fixed investment cost calculation issues for proper payback period display',
          'Enhanced natural language processing for complex error rate expressions',
          'Validated complete IMPACT framework with 827% ROI and 1.3-month payback',
          'Confirmed AI narrative generation with 7+ ROI mentions in business cases',
          'Tested end-to-end sharing functionality with database persistence',
          'Implemented professional formatting ready for PDF export',
          'Validated all calculation accuracy with manual verification checks'
        ]
      };
      res.json(versionInfo);
    } catch (error) {
      console.error('Error retrieving version info:', error);
      res.status(500).json({ message: 'Failed to retrieve version information' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

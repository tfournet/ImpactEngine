import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInterviewSchema, CalculationSchema, type Calculations } from "@shared/schema";
import { z } from "zod";

// IMPACT Framework calculation engine
class IMPACTCalculator {
  static calculate(data: any): Calculations {
    const calc: Calculations = {};
    
    // Phase 1: Quantify the Problem - Identify Manual Costs
    if (data.manual_time_per_task && data.task_frequency_per_month && data.employee_hourly_rate) {
      calc.manual_time_per_task = parseFloat(data.manual_time_per_task);
      calc.task_frequency_per_month = parseFloat(data.task_frequency_per_month);
      calc.employee_hourly_rate = parseFloat(data.employee_hourly_rate);
      calc.monthly_time_cost = (calc.manual_time_per_task / 60) * calc.task_frequency_per_month * calc.employee_hourly_rate;
    }
    
    // Phase 1: Quantify the Problem - Measure Manual Risk
    if (data.error_rate_percent && data.rework_time_per_error && calc.task_frequency_per_month && calc.employee_hourly_rate) {
      calc.error_rate_percent = parseFloat(data.error_rate_percent);
      calc.rework_time_per_error = parseFloat(data.rework_time_per_error);
      calc.direct_financial_loss_per_month = data.direct_financial_loss_per_month ? parseFloat(data.direct_financial_loss_per_month) : 0;
      
      calc.monthly_rework_cost = (calc.task_frequency_per_month * (calc.error_rate_percent / 100)) * 
                                 (calc.rework_time_per_error / 60) * calc.employee_hourly_rate;
      calc.total_monthly_risk_cost = calc.monthly_rework_cost + calc.direct_financial_loss_per_month;
    }
    
    // Phase 2: Define the Solution - Project the Investment
    if (data.dev_time_hours && data.dev_hourly_rate) {
      calc.dev_time_hours = parseFloat(data.dev_time_hours);
      calc.dev_hourly_rate = parseFloat(data.dev_hourly_rate);
      calc.one_time_tooling_costs = data.one_time_tooling_costs ? parseFloat(data.one_time_tooling_costs) : 0;
      calc.one_time_investment_cost = (calc.dev_time_hours * calc.dev_hourly_rate) + calc.one_time_tooling_costs;
    }
    
    // Phase 2: Define the Solution - Account for Ongoing Costs
    if (data.monthly_maintenance_hours && calc.dev_hourly_rate) {
      calc.monthly_maintenance_hours = parseFloat(data.monthly_maintenance_hours);
      calc.monthly_platform_subscription = data.monthly_platform_subscription ? parseFloat(data.monthly_platform_subscription) : 0;
      calc.monthly_automation_cost = (calc.monthly_maintenance_hours * calc.dev_hourly_rate) + calc.monthly_platform_subscription;
    }
    
    // Phase 3: Realize the IMPACT - Calculate Net Savings
    if (calc.monthly_time_cost !== undefined && calc.total_monthly_risk_cost !== undefined && calc.monthly_automation_cost !== undefined) {
      calc.total_monthly_manual_cost = calc.monthly_time_cost + calc.total_monthly_risk_cost;
      calc.net_monthly_savings = calc.total_monthly_manual_cost - calc.monthly_automation_cost;
      calc.annual_savings = calc.net_monthly_savings * 12;
      
      if (calc.one_time_investment_cost && calc.net_monthly_savings > 0) {
        calc.payback_period_months = calc.one_time_investment_cost / calc.net_monthly_savings;
        calc.first_year_roi_percent = ((calc.annual_savings - calc.one_time_investment_cost) / calc.one_time_investment_cost) * 100;
      }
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

  // Update interview with new response
  app.patch("/api/interviews/:id", async (req, res) => {
    try {
      const { response, currentPhase, currentStep } = req.body;
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      // Update responses and recalculate
      const updatedResponses = { ...interview.responses as any, ...response };
      const calculations = IMPACTCalculator.calculate(updatedResponses);
      
      const updates = {
        responses: updatedResponses,
        calculations,
        currentPhase,
        currentStep,
        updatedAt: new Date()
      };

      const updatedInterview = await storage.updateInterview(req.params.id, updates);
      res.json(updatedInterview);
    } catch (error) {
      res.status(500).json({ message: "Failed to update interview" });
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
      const userIntent = interview.userIntent;
      
      let narrative = {};
      
      if (userIntent === 'proposal') {
        narrative = {
          problem: `Currently, the manual process is costing you $${calc.total_monthly_manual_cost?.toFixed(2) || '0'} every month, combining direct labor with the significant financial and operational risks from errors.`,
          solution: `We propose a solution that requires a one-time investment of $${calc.one_time_investment_cost?.toFixed(2) || '0'} and will have an ongoing operational cost of only $${calc.monthly_automation_cost?.toFixed(2) || '0'} per month.`,
          impact: `This automation will deliver a net savings of $${calc.net_monthly_savings?.toFixed(2) || '0'} per month, which translates to $${calc.annual_savings?.toFixed(2) || '0'} in annual savings. You will achieve a full payback on your investment in just ${calc.payback_period_months?.toFixed(1) || '0'} months, with a first-year ROI of ${calc.first_year_roi_percent?.toFixed(1) || '0'}%.`
        };
      } else {
        narrative = {
          challenge: `The manual process was costing the business $${calc.total_monthly_manual_cost?.toFixed(2) || '0'} every month, combining direct labor with the significant financial and operational risks from errors.`,
          solution: `An automation was deployed with a one-time investment of $${calc.one_time_investment_cost?.toFixed(2) || '0'} and has an ongoing operational cost of only $${calc.monthly_automation_cost?.toFixed(2) || '0'} per month.`,
          impact: `This automation delivered a net savings of $${calc.net_monthly_savings?.toFixed(2) || '0'} per month, which translated to $${calc.annual_savings?.toFixed(2) || '0'} in annual savings. The business achieved a full payback on its investment in just ${calc.payback_period_months?.toFixed(1) || '0'} months, with a first-year ROI of ${calc.first_year_roi_percent?.toFixed(1) || '0'}%.`
        };
      }
      
      res.json({ narrative, calculations: calc });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate narrative" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

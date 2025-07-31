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
    if (data.manual_time_per_task && data.task_frequency_per_month && data.primary_employee_hourly_rate) {
      calc.manual_time_per_task = parseFloat(data.manual_time_per_task);
      calc.task_frequency_per_month = parseFloat(data.task_frequency_per_month);
      calc.primary_employee_hourly_rate = parseFloat(data.primary_employee_hourly_rate);
      
      // Calculate primary person time costs
      calc.monthly_time_cost = (calc.manual_time_per_task / 60) * calc.task_frequency_per_month * calc.primary_employee_hourly_rate;
      
      // Calculate additional people costs if data provided
      calc.additional_people_cost = 0;
      if (data.additional_people_time_per_task && data.additional_people_average_hourly_rate) {
        const additionalTimePerTask = parseFloat(data.additional_people_time_per_task);
        const additionalHourlyRate = parseFloat(data.additional_people_average_hourly_rate);
        calc.additional_people_cost = (additionalTimePerTask / 60) * calc.task_frequency_per_month * additionalHourlyRate;
        calc.monthly_time_cost += calc.additional_people_cost;
      }
    }
    
    // Phase 1: Quantify the Problem - Measure Manual Risk (from conversational responses)
    if (data.error_frequency && data.fixing_errors && calc.task_frequency_per_month && calc.primary_employee_hourly_rate) {
      // Estimate error rate from conversational description
      const errorFreq = data.error_frequency.toLowerCase();
      if (errorFreq.includes('1 in 10') || errorFreq.includes('10%')) {
        calc.error_rate_percent = 10;
      } else if (errorFreq.includes('1 in 20') || errorFreq.includes('5%')) {
        calc.error_rate_percent = 5;
      } else if (errorFreq.includes('20%') || errorFreq.includes('1 in 5')) {
        calc.error_rate_percent = 20;
      } else if (errorFreq.includes('rarely') || errorFreq.includes('uncommon')) {
        calc.error_rate_percent = 2;
      } else if (errorFreq.includes('often') || errorFreq.includes('frequent')) {
        calc.error_rate_percent = 15;
      } else {
        calc.error_rate_percent = 8; // Default reasonable estimate
      }
      
      // Estimate rework time from conversational description
      const fixingTime = data.fixing_errors.toLowerCase();
      if (fixingTime.includes('5') || fixingTime.includes('quick')) {
        calc.rework_time_per_error = 5;
      } else if (fixingTime.includes('30') || fixingTime.includes('half hour')) {
        calc.rework_time_per_error = 30;
      } else if (fixingTime.includes('hour') || fixingTime.includes('60')) {
        calc.rework_time_per_error = 60;
      } else if (fixingTime.includes('15') || fixingTime.includes('quarter')) {
        calc.rework_time_per_error = 15;
      } else {
        calc.rework_time_per_error = 20; // Default reasonable estimate
      }
      
      // Estimate financial impact from error impact description
      const errorImpact = data.error_impact ? data.error_impact.toLowerCase() : '';
      let estimatedFinancialLoss = 0;
      if (calc.monthly_time_cost && (errorImpact.includes('revenue') || errorImpact.includes('billing') || errorImpact.includes('lost'))) {
        estimatedFinancialLoss = calc.monthly_time_cost * 0.1; // 10% of time cost as financial impact
      } else if (calc.monthly_time_cost && (errorImpact.includes('overtime') || errorImpact.includes('extra work'))) {
        estimatedFinancialLoss = calc.monthly_time_cost * 0.05; // 5% additional cost
      }
      
      calc.direct_financial_loss_per_month = estimatedFinancialLoss;
      const effectiveHourlyRate = calc.primary_employee_hourly_rate + (calc.additional_people_cost || 0);
      calc.monthly_rework_cost = (calc.task_frequency_per_month * (calc.error_rate_percent / 100)) * 
                                 (calc.rework_time_per_error / 60) * effectiveHourlyRate;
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
      const maintenanceCost = calc.monthly_maintenance_hours * calc.dev_hourly_rate;
      
      // Calculate total monthly costs from ongoing services description
      let estimatedMonthlyCosts = 0;
      if (data.ongoing_services_needed) {
        const services = data.ongoing_services_needed.toLowerCase();
        // Extract numerical values and estimate costs
        const numbers = services.match(/\$?(\d+)/g);
        if (numbers) {
          estimatedMonthlyCosts = numbers.reduce((sum, num) => sum + parseInt(num.replace('$', '')), 0);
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
    
    // Phase 3: Realize the IMPACT - Calculate Net Savings
    if (calc.monthly_time_cost !== undefined && calc.total_monthly_risk_cost !== undefined && calc.monthly_automation_cost !== undefined) {
      calc.total_monthly_manual_cost = calc.monthly_time_cost + calc.total_monthly_risk_cost;
      calc.net_monthly_savings = calc.total_monthly_manual_cost - calc.monthly_automation_cost;
      calc.annual_savings = calc.net_monthly_savings * 12;
      
      // Fix divide by zero and ensure proper calculation
      if (calc.one_time_investment_cost && calc.one_time_investment_cost > 0 && calc.net_monthly_savings > 0) {
        calc.payback_period_months = calc.one_time_investment_cost / calc.net_monthly_savings;
        calc.first_year_roi_percent = ((calc.annual_savings - calc.one_time_investment_cost) / calc.one_time_investment_cost) * 100;
      } else if (calc.net_monthly_savings > 0) {
        // If no upfront cost, show immediate ROI
        calc.payback_period_months = 0;
        calc.first_year_roi_percent = 999; // Effectively infinite ROI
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
      const responses = interview.responses as any;
      const userIntent = interview.userIntent;
      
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
      
      let narrative = {};
      
      if (userIntent === 'proposal') {
        narrative = {
          title: `IMPACT Business Case: ${processName.charAt(0).toUpperCase() + processName.slice(1)} Automation`,
          executiveSummary: `This business case analyzes the automation opportunity for ${processName}, which currently costs $${calc.total_monthly_manual_cost?.toFixed(0)} monthly through direct labor and risk-related expenses. The proposed automation will deliver $${calc.net_monthly_savings?.toFixed(0)} in monthly savings with a payback period of ${calc.payback_period_months?.toFixed(1)} months.`,
          
          currentState: {
            title: "Current Manual Process Analysis",
            process: `Our analysis reveals that ${processName} currently operates through a series of manual interventions requiring ${processSteps.toLowerCase()}. Each execution demands ${calc.manual_time_per_task || 0} minutes of focused attention from skilled personnel. With ${calc.task_frequency_per_month || 0} monthly occurrences, this process consumes ${(((calc.manual_time_per_task || 0) * (calc.task_frequency_per_month || 0)) / 60).toFixed(1)} hours of valuable human capital that could be deployed on strategic initiatives.`,
            costs: `The financial burden of manual execution totals $${calc.monthly_time_cost?.toFixed(0)} monthly, calculated at a fully-loaded rate of $${calc.primary_employee_hourly_rate}/hour for primary personnel${calc.additional_people_cost ? `, with additional team member involvement contributing $${calc.additional_people_cost?.toFixed(0)} monthly in collaborative overhead` : ''}. This represents a significant recurring operational expense that scales directly with process volume.`,
            risks: `Beyond direct labor costs, the manual nature of this process introduces substantial quality and operational risks. Our assessment identifies ${errorTypes.toLowerCase()} occurring at approximately ${calc.error_rate_percent}% frequency across all process executions. When ${errorDiscovery.toLowerCase()}, remediation efforts typically consume ${calc.rework_time_per_error} minutes of unplanned work. The resulting ${errorImpacts.toLowerCase()} create cascading operational disruptions, generating an additional $${calc.total_monthly_risk_cost?.toFixed(0)} monthly in hidden costs through reduced efficiency, stakeholder management, and corrective actions.`,
            totalCost: `The comprehensive monthly cost of maintaining the current manual approach reaches $${calc.total_monthly_manual_cost?.toFixed(0)}, representing an annual operational burden of $${((calc.total_monthly_manual_cost || 0) * 12).toFixed(0)}. This substantial investment in manual processes presents a compelling automation opportunity.`
          },
          
          proposedSolution: {
            title: "Automation Solution Overview",
            approach: `The proposed automation solution will implement ${automationApproach} to eliminate manual intervention in ${processName}. This approach will reduce execution time to near-zero and virtually eliminate human error. ${customerInteraction ? `Additionally, ${customerInteraction} will improve the overall customer experience and reduce support overhead.` : ''} The solution will require ${calc.dev_time_hours || 0} hours of development at $${calc.dev_hourly_rate || 0}/hour.`,
            investment: `Initial investment includes $${(((calc.dev_time_hours || 0) * (calc.dev_hourly_rate || 0))).toFixed(0)} for development and implementation${calc.one_time_tooling_costs ? `, plus $${calc.one_time_tooling_costs} for tooling and setup costs` : ''}. Total one-time investment: $${calc.one_time_investment_cost?.toFixed(0)}.`,
            ongoing: `Ongoing operational costs will be minimal, requiring only ${calc.monthly_maintenance_hours || 0} hours monthly for monitoring and maintenance. The solution will depend on ${ongoingServices} with total monthly service costs of $${calc.total_monthly_automation_costs || 0}. Total monthly operational cost: $${calc.monthly_automation_cost?.toFixed(0)}.`
          },
          
          impactAnalysis: {
            title: "Financial Impact & ROI Analysis",
            savings: `The automation will eliminate $${calc.total_monthly_manual_cost?.toFixed(0)} in monthly manual costs while incurring only $${calc.monthly_automation_cost?.toFixed(0)} in operational expenses, delivering net monthly savings of $${calc.net_monthly_savings?.toFixed(0)}.`,
            roi: `Annual savings total $${calc.annual_savings?.toFixed(0)}. With an initial investment of $${calc.one_time_investment_cost?.toFixed(0)}, the solution will achieve full payback in ${calc.payback_period_months?.toFixed(1)} months and deliver a first-year ROI of ${calc.first_year_roi_percent?.toFixed(1)}%.`,
            benefits: `Beyond direct cost savings, automation will eliminate quality risks, improve process consistency, free up skilled resources for higher-value activities, and provide better audit trails and compliance reporting.`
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

  // Convert proposal to case study
  app.post("/api/interviews/:id/convert-to-case-study", async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      
      if (!interview) {
        return res.status(404).json({ message: "Interview not found" });
      }

      if (interview.userIntent !== 'proposal') {
        return res.status(400).json({ message: "Can only convert proposals to case studies" });
      }

      // Create new interview as case study with same data
      const caseStudyData = {
        userIntent: 'case_study' as const,
        currentPhase: interview.currentPhase,
        currentStep: interview.currentStep,
        responses: interview.responses as Record<string, any>,
        calculations: interview.calculations as Calculations,
        isComplete: interview.isComplete
      };

      const caseStudyInterview = await storage.createInterview(caseStudyData);
      res.json(caseStudyInterview);
    } catch (error) {
      res.status(500).json({ message: "Failed to convert to case study" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

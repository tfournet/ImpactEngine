import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const interviews = pgTable("interviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userIntent: text("user_intent").notNull(), // 'proposal' or 'case_study'
  currentPhase: integer("current_phase").notNull().default(1),
  currentStep: text("current_step").notNull().default("I"),
  responses: jsonb("responses").notNull().default({}),
  calculations: jsonb("calculations").notNull().default({}),
  processName: text("process_name"), // AI-generated process name
  isComplete: integer("is_complete").notNull().default(0), // 0 or 1 for boolean
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertInterviewSchema = createInsertSchema(interviews).pick({
  userIntent: true,
  currentPhase: true,
  currentStep: true,
  responses: true,
  calculations: true,
  processName: true,
  isComplete: true,
});

export type InsertInterview = z.infer<typeof insertInterviewSchema>;
export type Interview = typeof interviews.$inferSelect;

// Shared business cases table for generating shareable URLs
export const sharedBusinessCases = pgTable("shared_business_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shareId: varchar("share_id").unique().notNull(), // Short random ID for URLs
  title: varchar("title").notNull(),
  processDescription: text("process_description"),
  userIntent: varchar("user_intent").notNull(),
  responses: jsonb("responses").notNull(),
  calculations: jsonb("calculations").notNull(),
  narrative: jsonb("narrative"),
  caseStudy: jsonb("case_study"),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // Optional expiration date
});

export type InsertSharedBusinessCase = typeof sharedBusinessCases.$inferInsert;
export type SharedBusinessCase = typeof sharedBusinessCases.$inferSelect;

// Framework calculation types
export const CalculationSchema = z.object({
  // Phase 1: Quantify the Problem
  manual_time_per_task: z.number().optional(),
  task_frequency_per_month: z.number().optional(),
  primary_employee_hourly_rate: z.number().optional(),
  additional_people_cost: z.number().optional(),
  monthly_time_cost: z.number().optional(),
  
  error_rate_percent: z.number().optional(),
  rework_time_per_error: z.number().optional(),
  direct_financial_loss_per_month: z.number().optional(),
  monthly_rework_cost: z.number().optional(),
  total_monthly_risk_cost: z.number().optional(),
  
  // Phase 2: Define the Solution
  dev_time_hours: z.number().optional(),
  dev_hourly_rate: z.number().optional(),
  one_time_tooling_costs: z.number().optional(),
  one_time_investment_cost: z.number().optional(),
  
  monthly_maintenance_hours: z.number().optional(),
  total_monthly_automation_costs: z.number().optional(),
  monthly_automation_cost: z.number().optional(),
  
  // Phase 3: Realize the IMPACT
  total_monthly_manual_cost: z.number().optional(),
  net_monthly_savings: z.number().optional(),
  annual_savings: z.number().optional(),
  payback_period_months: z.number().optional(),
  first_year_roi_percent: z.number().optional(),
});

export type Calculations = z.infer<typeof CalculationSchema>;

export const ResponseSchema = z.object({
  // Phase 1: Identify Manual Costs
  process_description: z.string().optional(),
  process_steps: z.string().optional(),
  manual_time_per_task: z.string().optional(),
  task_frequency_per_month: z.string().optional(),
  primary_employee_hourly_rate: z.string().optional(),
  other_people_involved: z.string().optional(),
  additional_people_time_per_task: z.string().optional(),
  additional_people_average_hourly_rate: z.string().optional(),
  
  // Phase 1: Measure Manual Risk
  common_errors: z.string().optional(),
  error_discovery: z.string().optional(),
  error_frequency: z.string().optional(),
  fixing_errors: z.string().optional(),
  error_impact: z.string().optional(),
  
  // Phase 2: Project the Investment
  dev_time_hours: z.string().optional(),
  dev_hourly_rate: z.string().optional(),
  automation_approach: z.string().optional(),
  customer_interaction: z.string().optional(),
  one_time_tooling_costs: z.string().optional(),
  
  // Phase 2: Account for Ongoing Costs
  monthly_maintenance_hours: z.string().optional(),
  ongoing_services_needed: z.string().optional(),
  total_monthly_automation_costs: z.string().optional(),
  
  // Phase 3: Calculate and Tell the Story
  savings_confirmation: z.string().optional(),
  business_case_context: z.string().optional(),
});

export type Responses = z.infer<typeof ResponseSchema>;

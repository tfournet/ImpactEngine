import { type Interview, type InsertInterview } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getInterview(id: string): Promise<Interview | undefined>;
  createInterview(interview: InsertInterview): Promise<Interview>;
  updateInterview(id: string, updates: Partial<Interview>): Promise<Interview | undefined>;
  deleteInterview(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private interviews: Map<string, Interview>;

  constructor() {
    this.interviews = new Map();
  }

  async getInterview(id: string): Promise<Interview | undefined> {
    return this.interviews.get(id);
  }

  async createInterview(insertInterview: InsertInterview): Promise<Interview> {
    const id = randomUUID();
    const interview: Interview = { 
      id,
      userIntent: insertInterview.userIntent,
      currentPhase: insertInterview.currentPhase ?? 1,
      currentStep: insertInterview.currentStep ?? 'I',
      responses: insertInterview.responses ?? {},
      calculations: insertInterview.calculations ?? {},
      isComplete: insertInterview.isComplete ?? 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.interviews.set(id, interview);
    return interview;
  }

  async updateInterview(id: string, updates: Partial<Interview>): Promise<Interview | undefined> {
    const existing = this.interviews.get(id);
    if (!existing) return undefined;
    
    const updated: Interview = { 
      ...existing, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.interviews.set(id, updated);
    return updated;
  }

  async deleteInterview(id: string): Promise<boolean> {
    return this.interviews.delete(id);
  }
}

export const storage = new MemStorage();

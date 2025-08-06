import { 
  type Interview, 
  type InsertInterview,
  type SharedBusinessCase,
  type InsertSharedBusinessCase,
  sharedBusinessCases
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getInterview(id: string): Promise<Interview | undefined>;
  createInterview(interview: InsertInterview): Promise<Interview>;
  updateInterview(id: string, updates: Partial<Interview>): Promise<Interview | undefined>;
  deleteInterview(id: string): Promise<boolean>;
  
  // Shared business case methods
  saveSharedBusinessCase(businessCase: InsertSharedBusinessCase): Promise<SharedBusinessCase>;
  getSharedBusinessCase(shareId: string): Promise<SharedBusinessCase | undefined>;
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
      processName: insertInterview.processName ?? null,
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

  // Generate a short random ID for sharing
  private generateShareId(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  async saveSharedBusinessCase(businessCase: InsertSharedBusinessCase): Promise<SharedBusinessCase> {
    const shareId = this.generateShareId();
    const [saved] = await db
      .insert(sharedBusinessCases)
      .values({
        ...businessCase,
        shareId,
      })
      .returning();
    return saved;
  }

  async getSharedBusinessCase(shareId: string): Promise<SharedBusinessCase | undefined> {
    const [businessCase] = await db
      .select()
      .from(sharedBusinessCases)
      .where(eq(sharedBusinessCases.shareId, shareId));
    return businessCase;
  }
}

export const storage = new MemStorage();

import { 
  users, 
  units, 
  presets, 
  type User, 
  type InsertUser, 
  type Unit, 
  type InsertUnit,
  type Preset,
  type InsertPreset
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

// Storage interface for application data
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Unit methods
  getUnits(): Promise<Unit[]>;
  getUnit(id: number): Promise<Unit | undefined>;
  createUnit(unit: InsertUnit): Promise<Unit>;
  updateUnit(id: number, unit: Partial<InsertUnit>): Promise<Unit | undefined>;
  deleteUnit(id: number): Promise<boolean>;
  
  // Preset methods
  getPresets(): Promise<Preset[]>;
  getPreset(id: number): Promise<Preset | undefined>;
  createPreset(preset: InsertPreset): Promise<Preset>;
  updatePreset(id: number, preset: Partial<InsertPreset>): Promise<Preset | undefined>;
  deletePreset(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }
  
  // Unit methods
  async getUnits(): Promise<Unit[]> {
    return await db.select().from(units);
  }
  
  async getUnit(id: number): Promise<Unit | undefined> {
    const [unit] = await db.select().from(units).where(eq(units.id, id));
    return unit || undefined;
  }
  
  async createUnit(insertUnit: InsertUnit): Promise<Unit> {
    const [unit] = await db
      .insert(units)
      .values({
        ...insertUnit,
        doorPosition: insertUnit.doorPosition || 'left',
        rooms: insertUnit.rooms || []
      })
      .returning();
    return unit;
  }
  
  async updateUnit(id: number, updates: Partial<InsertUnit>): Promise<Unit | undefined> {
    const [unit] = await db
      .update(units)
      .set(updates)
      .where(eq(units.id, id))
      .returning();
    return unit || undefined;
  }
  
  async deleteUnit(id: number): Promise<boolean> {
    const result = await db.delete(units).where(eq(units.id, id));
    return (result.rowCount ?? 0) > 0;
  }
  
  // Preset methods
  async getPresets(): Promise<Preset[]> {
    return await db.select().from(presets);
  }
  
  async getPreset(id: number): Promise<Preset | undefined> {
    const [preset] = await db.select().from(presets).where(eq(presets.id, id));
    return preset || undefined;
  }
  
  async createPreset(insertPreset: InsertPreset): Promise<Preset> {
    const [preset] = await db
      .insert(presets)
      .values(insertPreset)
      .returning();
    return preset;
  }
  
  async updatePreset(id: number, updates: Partial<InsertPreset>): Promise<Preset | undefined> {
    const [preset] = await db
      .update(presets)
      .set(updates)
      .where(eq(presets.id, id))
      .returning();
    return preset || undefined;
  }
  
  async deletePreset(id: number): Promise<boolean> {
    const result = await db.delete(presets).where(eq(presets.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const storage = new DatabaseStorage();

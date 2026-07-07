import { 
  type User, 
  type InsertUser, 
  type Unit, 
  type InsertUnit,
  type Preset,
  type InsertPreset
} from "@shared/schema";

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

export class LocalStorage implements IStorage {
  private static KEYS = {
    USERS: 'unit_configurator_users',
    UNITS: 'unit_configurator_units',
    PRESETS: 'unit_configurator_presets',
    COUNTERS: 'unit_configurator_counters'
  };

  private getCounters() {
    const stored = localStorage.getItem(LocalStorage.KEYS.COUNTERS);
    if (stored) {
      return JSON.parse(stored);
    }
    return {
      userId: 1,
      unitId: 1,
      presetId: 1
    };
  }

  private setCounters(counters: any) {
    localStorage.setItem(LocalStorage.KEYS.COUNTERS, JSON.stringify(counters));
  }

  private getUsers(): User[] {
    const stored = localStorage.getItem(LocalStorage.KEYS.USERS);
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  }

  private setUsers(users: User[]) {
    localStorage.setItem(LocalStorage.KEYS.USERS, JSON.stringify(users));
  }

  private getUnitsFromStorage(): Unit[] {
    const stored = localStorage.getItem(LocalStorage.KEYS.UNITS);
    if (stored) {
      return JSON.parse(stored);
    }
    // Initialize with default units
    const defaultUnits = [
      { id: 1, name: 'A', color: '#EF4444', width: 20, length: 32, doorPosition: 'left' },
      { id: 2, name: 'B', color: '#3B82F6', width: 24, length: 40, doorPosition: 'left' },
      { id: 3, name: 'C', color: '#10B981', width: 22, length: 36, doorPosition: 'left' }
    ];
    this.setUnits(defaultUnits);
    return defaultUnits;
  }

  private setUnits(units: Unit[]) {
    localStorage.setItem(LocalStorage.KEYS.UNITS, JSON.stringify(units));
  }

  private getPresetsFromStorage(): Preset[] {
    const stored = localStorage.getItem(LocalStorage.KEYS.PRESETS);
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  }

  private setPresets(presets: Preset[]) {
    localStorage.setItem(LocalStorage.KEYS.PRESETS, JSON.stringify(presets));
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const users = this.getUsers();
    return users.find(u => u.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const users = this.getUsers();
    return users.find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const users = this.getUsers();
    const counters = this.getCounters();
    
    const user: User = { ...insertUser, id: counters.userId };
    users.push(user);
    
    this.setUsers(users);
    this.setCounters({ ...counters, userId: counters.userId + 1 });
    
    return user;
  }

  // Unit methods
  async getUnits(): Promise<Unit[]> {
    return this.getUnitsFromStorage();
  }

  async getUnit(id: number): Promise<Unit | undefined> {
    const units = this.getUnitsFromStorage();
    return units.find(u => u.id === id);
  }

  async createUnit(insertUnit: InsertUnit): Promise<Unit> {
    const units = this.getUnitsFromStorage();
    const counters = this.getCounters();
    
    const unit: Unit = { ...insertUnit, id: counters.unitId };
    units.push(unit);
    
    this.setUnits(units);
    this.setCounters({ ...counters, unitId: counters.unitId + 1 });
    
    return unit;
  }

  async updateUnit(id: number, updates: Partial<InsertUnit>): Promise<Unit | undefined> {
    const units = this.getUnitsFromStorage();
    const unitIndex = units.findIndex(u => u.id === id);
    
    if (unitIndex === -1) {
      return undefined;
    }
    
    const updatedUnit: Unit = { ...units[unitIndex], ...updates };
    units[unitIndex] = updatedUnit;
    
    this.setUnits(units);
    return updatedUnit;
  }

  async deleteUnit(id: number): Promise<boolean> {
    const units = this.getUnitsFromStorage();
    const unitIndex = units.findIndex(u => u.id === id);
    
    if (unitIndex === -1) {
      return false;
    }
    
    units.splice(unitIndex, 1);
    this.setUnits(units);
    return true;
  }

  // Preset methods
  async getPresets(): Promise<Preset[]> {
    return this.getPresetsFromStorage();
  }

  async getPreset(id: number): Promise<Preset | undefined> {
    const presets = this.getPresetsFromStorage();
    return presets.find(p => p.id === id);
  }

  async createPreset(insertPreset: InsertPreset): Promise<Preset> {
    const presets = this.getPresetsFromStorage();
    const counters = this.getCounters();
    
    const preset: Preset = { ...insertPreset, id: counters.presetId };
    presets.push(preset);
    
    this.setPresets(presets);
    this.setCounters({ ...counters, presetId: counters.presetId + 1 });
    
    return preset;
  }

  async updatePreset(id: number, updates: Partial<InsertPreset>): Promise<Preset | undefined> {
    const presets = this.getPresetsFromStorage();
    const presetIndex = presets.findIndex(p => p.id === id);
    
    if (presetIndex === -1) {
      return undefined;
    }
    
    const updatedPreset: Preset = { ...presets[presetIndex], ...updates };
    presets[presetIndex] = updatedPreset;
    
    this.setPresets(presets);
    return updatedPreset;
  }

  async deletePreset(id: number): Promise<boolean> {
    const presets = this.getPresetsFromStorage();
    const presetIndex = presets.findIndex(p => p.id === id);
    
    if (presetIndex === -1) {
      return false;
    }
    
    presets.splice(presetIndex, 1);
    this.setPresets(presets);
    return true;
  }
}

export const localStorage = new LocalStorage();
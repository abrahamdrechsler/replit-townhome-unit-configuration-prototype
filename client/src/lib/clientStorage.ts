import { Unit, Preset, InsertUnit, InsertPreset } from '@shared/schema';

// Client-side storage using localStorage
class ClientStorage {
  private readonly UNITS_KEY = 'units';
  private readonly PRESETS_KEY = 'presets';

  constructor() {
    this.initializeDefaults();
  }

  private initializeDefaults() {
    // Initialize with default units if none exist
    if (!localStorage.getItem(this.UNITS_KEY)) {
      const defaultUnits: Unit[] = [
        { id: 1, name: 'A', color: '#EF4444', width: 20, length: 32, doorPosition: 'left', rooms: [] },
        { id: 2, name: 'B', color: '#3B82F6', width: 24, length: 40, doorPosition: 'left', rooms: [] },
        { id: 3, name: 'C', color: '#10B981', width: 22, length: 36, doorPosition: 'left', rooms: [] },
      ];
      localStorage.setItem(this.UNITS_KEY, JSON.stringify(defaultUnits));
    }

    if (!localStorage.getItem(this.PRESETS_KEY)) {
      localStorage.setItem(this.PRESETS_KEY, JSON.stringify([]));
    }
  }

  // Unit methods
  getUnits(): Unit[] {
    const units = localStorage.getItem(this.UNITS_KEY);
    return units ? JSON.parse(units) : [];
  }

  getUnit(id: number): Unit | undefined {
    const units = this.getUnits();
    return units.find(unit => unit.id === id);
  }

  createUnit(insertUnit: InsertUnit): Unit {
    const units = this.getUnits();
    const id = Math.max(0, ...units.map(u => u.id)) + 1;
    const newUnit: Unit = {
      ...insertUnit,
      id,
      doorPosition: insertUnit.doorPosition || 'left',
      rooms: insertUnit.rooms || []
    };
    units.push(newUnit);
    localStorage.setItem(this.UNITS_KEY, JSON.stringify(units));
    return newUnit;
  }

  updateUnit(id: number, updates: Partial<InsertUnit>): Unit | undefined {
    const units = this.getUnits();
    const index = units.findIndex(unit => unit.id === id);
    if (index === -1) return undefined;

    units[index] = { ...units[index], ...updates };
    localStorage.setItem(this.UNITS_KEY, JSON.stringify(units));
    return units[index];
  }

  deleteUnit(id: number): boolean {
    const units = this.getUnits();
    const filteredUnits = units.filter(unit => unit.id !== id);
    if (filteredUnits.length === units.length) return false;
    
    localStorage.setItem(this.UNITS_KEY, JSON.stringify(filteredUnits));
    return true;
  }

  // Preset methods
  getPresets(): Preset[] {
    const presets = localStorage.getItem(this.PRESETS_KEY);
    return presets ? JSON.parse(presets) : [];
  }

  getPreset(id: number): Preset | undefined {
    const presets = this.getPresets();
    return presets.find(preset => preset.id === id);
  }

  createPreset(insertPreset: InsertPreset): Preset {
    const presets = this.getPresets();
    const id = Math.max(0, ...presets.map(p => p.id)) + 1;
    const newPreset: Preset = { ...insertPreset, id };
    presets.push(newPreset);
    localStorage.setItem(this.PRESETS_KEY, JSON.stringify(presets));
    return newPreset;
  }

  updatePreset(id: number, updates: Partial<InsertPreset>): Preset | undefined {
    const presets = this.getPresets();
    const index = presets.findIndex(preset => preset.id === id);
    if (index === -1) return undefined;

    presets[index] = { ...presets[index], ...updates };
    localStorage.setItem(this.PRESETS_KEY, JSON.stringify(presets));
    return presets[index];
  }

  deletePreset(id: number): boolean {
    const presets = this.getPresets();
    const filteredPresets = presets.filter(preset => preset.id !== id);
    if (filteredPresets.length === presets.length) return false;
    
    localStorage.setItem(this.PRESETS_KEY, JSON.stringify(filteredPresets));
    return true;
  }

  // Data management
  exportData() {
    return {
      units: this.getUnits(),
      presets: this.getPresets()
    };
  }

  importData(data: { units: Unit[], presets: Preset[] }) {
    localStorage.setItem(this.UNITS_KEY, JSON.stringify(data.units));
    localStorage.setItem(this.PRESETS_KEY, JSON.stringify(data.presets));
  }

  clearAll() {
    localStorage.removeItem(this.UNITS_KEY);
    localStorage.removeItem(this.PRESETS_KEY);
    this.initializeDefaults();
  }
}

export const clientStorage = new ClientStorage();
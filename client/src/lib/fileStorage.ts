import { 
  type Unit, 
  type InsertUnit,
  type Preset,
  type InsertPreset
} from "@shared/schema";

export interface AppData {
  units: Unit[];
  presets: Preset[];
  version: string;
  exportedAt: string;
}

export class FileStorageManager {
  private static CURRENT_VERSION = "1.0.0";
  
  // Default units that come with the app
  private static DEFAULT_UNITS: Unit[] = [
    { id: 1, name: 'A', color: '#EF4444', width: 20, length: 32, doorPosition: 'left' },
    { id: 2, name: 'B', color: '#3B82F6', width: 24, length: 40, doorPosition: 'left' },
    { id: 3, name: 'C', color: '#10B981', width: 22, length: 36, doorPosition: 'left' }
  ];

  // Export current app data to JSON
  static exportToJSON(units: Unit[], presets: Preset[]): string {
    const data: AppData = {
      units,
      presets,
      version: this.CURRENT_VERSION,
      exportedAt: new Date().toISOString()
    };
    
    return JSON.stringify(data, null, 2);
  }

  // Import app data from JSON
  static importFromJSON(jsonString: string): AppData {
    try {
      const data = JSON.parse(jsonString) as AppData;
      
      // Validate the structure
      if (!data.units || !Array.isArray(data.units)) {
        throw new Error('Invalid data format: units array is missing or invalid');
      }
      
      if (!data.presets || !Array.isArray(data.presets)) {
        throw new Error('Invalid data format: presets array is missing or invalid');
      }
      
      // Validate units have required fields
      for (const unit of data.units) {
        if (!unit.id || !unit.name || !unit.color || !unit.width || !unit.length || !unit.doorPosition) {
          throw new Error(`Invalid unit data: ${JSON.stringify(unit)}`);
        }
      }
      
      // Validate presets have required fields
      for (const preset of data.presets) {
        if (!preset.id || !preset.name || !preset.configuration) {
          throw new Error(`Invalid preset data: ${JSON.stringify(preset)}`);
        }
      }
      
      return data;
    } catch (error) {
      throw new Error(`Failed to import data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Download JSON file
  static downloadJSON(units: Unit[], presets: Preset[], filename?: string) {
    const jsonString = this.exportToJSON(units, presets);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `unit-configurator-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Upload JSON file
  static uploadJSON(): Promise<AppData> {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) {
          reject(new Error('No file selected'));
          return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const jsonString = e.target?.result as string;
            const data = this.importFromJSON(jsonString);
            resolve(data);
          } catch (error) {
            reject(error);
          }
        };
        reader.readAsText(file);
      };
      
      input.click();
    });
  }

  // Get default units for initial setup
  static getDefaultUnits(): Unit[] {
    return [...this.DEFAULT_UNITS];
  }

  // Reset to default data
  static getDefaultData(): AppData {
    return {
      units: this.getDefaultUnits(),
      presets: [],
      version: this.CURRENT_VERSION,
      exportedAt: new Date().toISOString()
    };
  }
}
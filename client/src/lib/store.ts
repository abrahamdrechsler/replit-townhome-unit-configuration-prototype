import { create } from 'zustand';
import { Configuration, UNASSIGNED_UNIT, Room } from '@shared/schema';
import { FileStorageManager, type AppData } from './fileStorage';
import { clientStorage } from './clientStorage';

export type Unit = {
  id: number;
  name: string;
  color: string;
  width: number;
  length: number;
  doorPosition: string;
  rooms: Room[];
};

export type Preset = {
  id: number;
  name: string;
  configuration: Configuration;
};

export type UnitForm = {
  name: string;
  color: string;
  width: number;
  length: number;
  doorPosition: string;
  rooms: Room[];
};

export type ModalData = {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: (() => void) | null;
};

export type UnassignedUnit = {
  width: number;
  length: number;
};

interface UnitConfiguratorState {
  // Canvas dimensions
  scaleRatio: number;
  
  // Unit catalog
  units: Unit[];
  
  // Unit configuration
  configuration: Configuration;
  
  // Presets
  presets: Preset[];
  selectedPresetId: number | null;
  
  // Unit form for create/edit
  isUnitFormVisible: boolean;
  unitForm: UnitForm;
  editingUnitId: number | null;
  
  // Selected lot for inspection (index in the configuration)
  selectedLotIndex: number | null;
  
  // Modal for confirmations
  modal: ModalData;
  
  // Unassigned unit (for missing units)
  unassignedUnit: UnassignedUnit;
  
  // UI panel sizes (for resizable panels)
  leftPanelWidth: number;
  rightPanelWidth: number;
  
  // Split canvas view for unit editing
  isSplitCanvasMode: boolean;
  editingUnitInCanvas: Unit | null;
  
  // Room editing
  selectedRoomId: string | null;
  isDrawingRoom: boolean;
  drawingStart: { x: number; y: number } | null;
  
  // Actions
  setLeftPanelWidth: (width: number) => void;
  setRightPanelWidth: (width: number) => void;
  fetchUnits: () => Promise<void>;
  fetchPresets: () => Promise<void>;
  setUnitCount: (count: number) => void;
  assignUnit: (index: number, unitId: number | null) => void;
  setVerticalOffset: (index: number, offset: number) => void; // Set vertical offset for a lot
  setDoorPositionOverride: (index: number, doorPosition: string | null) => void; // Set door position override for a lot
  reorderLots: (sourceIndex: number, destinationIndex: number) => void; // Reorder lots via drag and drop
  insertUnitAt: (position: number) => void; // Insert a unit at specific position
  insertUnitAtStart: () => void; // Insert a unit at the beginning
  insertUnitAtEnd: () => void; // Insert a unit at the end
  deleteLot: (index: number) => void; // Delete a lot at specific position
  setSelectedLotIndex: (index: number | null) => void; // Select a lot for inspection
  savePreset: (name: string) => Promise<void>;
  loadPreset: (presetId: number) => void;
  deletePreset: (presetId: number) => Promise<void>; // Delete a preset
  setSelectedPresetId: (id: number | null) => void;
  showUnitForm: (isEditing?: boolean, unitId?: number) => void;
  hideUnitForm: () => void;
  updateUnitForm: (field: keyof UnitForm, value: string | number) => void;
  saveUnit: () => Promise<void>;
  deleteUnit: (unitId: number) => void;
  showModal: (title: string, message: string, onConfirm: () => void) => void;
  hideModal: () => void;
  setScaleRatio: (ratio: number) => void;
  
  // File import/export
  exportData: () => void;
  importData: () => Promise<void>;
  
  // Split canvas actions
  enterSplitCanvasMode: (unit: Unit) => void;
  exitSplitCanvasMode: () => void;
  
  // Room management actions
  selectRoom: (roomId: string | null) => void;
  startDrawingRoom: (x: number, y: number) => void;
  finishDrawingRoom: (endX: number, endY: number) => void;
  cancelDrawingRoom: () => void;
  deleteRoom: (roomId: string) => void;
  moveRoom: (roomId: string, direction: 'up' | 'down' | 'left' | 'right') => void;
  calculateUnitDimensions: (rooms: Room[]) => { width: number; length: number };
  updateUnitRooms: (unitId: number, rooms: Room[]) => Promise<void>;
}

const useConfiguratorStore = create<UnitConfiguratorState>((set, get) => ({
  // Initial states
  scaleRatio: 5, // 5px = 1ft
  units: [],
  configuration: {
    unitCount: 4,
    units: [null, null, null, null],
    verticalOffsets: [0, 0, 0, 0], // Default no offset
  },
  presets: [],
  selectedPresetId: null,
  isUnitFormVisible: false,
  unitForm: {
    name: '',
    color: '#3B82F6',
    width: 20,
    length: 40,
    doorPosition: 'left',
    rooms: [],
  },
  editingUnitId: null,
  selectedLotIndex: null,
  modal: {
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  },
  unassignedUnit: UNASSIGNED_UNIT,
  leftPanelWidth: 256, // Default 64 * 4 = 256px
  rightPanelWidth: 256,
  
  // Split canvas initial state
  isSplitCanvasMode: false,
  editingUnitInCanvas: null,
  
  // Room editing initial state
  selectedRoomId: null,
  isDrawingRoom: false,
  drawingStart: null,
  
  // Actions
  setLeftPanelWidth: (width) => set({ leftPanelWidth: width }),
  setRightPanelWidth: (width) => set({ rightPanelWidth: width }),
  
  fetchUnits: async () => {
    const units = clientStorage.getUnits() as Unit[];
    set({ units });
  },
  
  fetchPresets: async () => {
    const presets = clientStorage.getPresets() as Preset[];
    set({ presets });
  },
  
  setUnitCount: (count) => {
    const { configuration } = get();
    const newUnits = [...configuration.units];
    
    // Adjust array size
    if (count > configuration.unitCount) {
      // Add nulls for new slots
      while (newUnits.length < count) {
        newUnits.push(null);
      }
    } else if (count < configuration.unitCount) {
      // Remove extra slots
      newUnits.length = count;
    }
    
    set({
      configuration: {
        unitCount: count,
        units: newUnits,
      }
    });
  },
  
  assignUnit: (index, unitId) => {
    const { configuration } = get();
    const newUnits = [...configuration.units];
    newUnits[index] = unitId;
    
    set({
      configuration: {
        ...configuration,
        units: newUnits,
      }
    });
  },
  
  // Set the vertical offset for a lot (in feet)
  setVerticalOffset: (index, offset) => {
    const { configuration } = get();
    
    // Ensure verticalOffsets array exists
    const verticalOffsets = [...(configuration.verticalOffsets || [])];
    
    // Ensure the array is the right size
    while (verticalOffsets.length < configuration.unitCount) {
      verticalOffsets.push(0);
    }
    
    // Set the offset
    verticalOffsets[index] = offset;
    
    set({
      configuration: {
        ...configuration,
        verticalOffsets,
      }
    });
  },
  
  // Set door position override for a lot - null means use catalog unit's door position
  setDoorPositionOverride: (index, doorPosition) => {
    const { configuration } = get();
    
    // Ensure doorPositionOverrides array exists
    const doorPositionOverrides = [...(configuration.doorPositionOverrides || [])];
    
    // Ensure the array is the right size
    while (doorPositionOverrides.length < configuration.unitCount) {
      doorPositionOverrides.push(null);
    }
    
    // Set the door position override
    doorPositionOverrides[index] = doorPosition;
    
    set({
      configuration: {
        ...configuration,
        doorPositionOverrides,
      }
    });
  },
  
  // Reorder lots via drag and drop
  reorderLots: (sourceIndex, destinationIndex) => {
    const { configuration } = get();
    
    // Don't do anything if source and destination are the same
    if (sourceIndex === destinationIndex) return;
    
    // Create copies of the arrays
    const newUnits = [...configuration.units];
    const newVerticalOffsets = [...(configuration.verticalOffsets || [])];
    const newDoorPositionOverrides = [...(configuration.doorPositionOverrides || [])];
    
    // Ensure the arrays are the right size
    while (newVerticalOffsets.length < configuration.unitCount) {
      newVerticalOffsets.push(0);
    }
    
    while (newDoorPositionOverrides.length < configuration.unitCount) {
      newDoorPositionOverrides.push(null);
    }
    
    // Remove the unit from the source index
    const [movedUnit] = newUnits.splice(sourceIndex, 1);
    const [movedOffset] = newVerticalOffsets.splice(sourceIndex, 1);
    const [movedDoorPosition] = newDoorPositionOverrides.splice(sourceIndex, 1);
    
    // Insert the unit at the destination index
    newUnits.splice(destinationIndex, 0, movedUnit);
    newVerticalOffsets.splice(destinationIndex, 0, movedOffset);
    newDoorPositionOverrides.splice(destinationIndex, 0, movedDoorPosition);
    
    // Update the selected lot index if needed
    let newSelectedLotIndex = get().selectedLotIndex;
    if (newSelectedLotIndex !== null) {
      if (newSelectedLotIndex === sourceIndex) {
        // If the selected lot is the one being moved, update the selection to follow it
        newSelectedLotIndex = destinationIndex;
      } else if (
        (sourceIndex < newSelectedLotIndex && newSelectedLotIndex <= destinationIndex) ||
        (sourceIndex > newSelectedLotIndex && newSelectedLotIndex >= destinationIndex)
      ) {
        // Shift selection if it's in the range that gets shifted by the reordering
        newSelectedLotIndex = sourceIndex < destinationIndex 
          ? newSelectedLotIndex - 1 
          : newSelectedLotIndex + 1;
      }
    }
    
    set({
      configuration: {
        ...configuration,
        units: newUnits,
        verticalOffsets: newVerticalOffsets,
        doorPositionOverrides: newDoorPositionOverrides,
      },
      selectedLotIndex: newSelectedLotIndex,
    });
  },
  
  // Insert a unit at a specific position (index)
  insertUnitAt: (position) => {
    const { configuration } = get();
    const newUnits = [...configuration.units];
    
    // Get the existing vertical offsets (if any)
    const verticalOffsets = [...(configuration.verticalOffsets || [])];
    
    // Get the existing door position overrides (if any)
    const doorPositionOverrides = [...(configuration.doorPositionOverrides || [])];
    
    // Ensure the arrays are the right size
    while (verticalOffsets.length < configuration.unitCount) {
      verticalOffsets.push(0);
    }
    
    while (doorPositionOverrides.length < configuration.unitCount) {
      doorPositionOverrides.push(null);
    }
    
    // Splice adds an element (null) at the specified position
    newUnits.splice(position, 0, null);
    
    // Insert a 0 offset at the same position
    verticalOffsets.splice(position, 0, 0);
    
    // Insert null door position override at the same position
    doorPositionOverrides.splice(position, 0, null);
    
    set({
      configuration: {
        unitCount: configuration.unitCount + 1,
        units: newUnits,
        verticalOffsets: verticalOffsets,
        doorPositionOverrides: doorPositionOverrides,
      }
    });
  },
  
  // Insert a unit at the beginning
  insertUnitAtStart: () => {
    const { configuration } = get();
    const newUnits = [null, ...configuration.units];
    
    // Get the existing vertical offsets (if any)
    const verticalOffsets = [...(configuration.verticalOffsets || [])];
    
    // Get the existing door position overrides (if any)
    const doorPositionOverrides = [...(configuration.doorPositionOverrides || [])];
    
    // Ensure the arrays are the right size
    while (verticalOffsets.length < configuration.unitCount) {
      verticalOffsets.push(0);
    }
    
    while (doorPositionOverrides.length < configuration.unitCount) {
      doorPositionOverrides.push(null);
    }
    
    // Add a 0 offset at the beginning
    const newVerticalOffsets = [0, ...verticalOffsets];
    
    // Add a null door position override at the beginning
    const newDoorPositionOverrides = [null, ...doorPositionOverrides];
    
    set({
      configuration: {
        unitCount: configuration.unitCount + 1,
        units: newUnits,
        verticalOffsets: newVerticalOffsets,
        doorPositionOverrides: newDoorPositionOverrides,
      }
    });
  },
  
  // Insert a unit at the end
  insertUnitAtEnd: () => {
    const { configuration } = get();
    const newUnits = [...configuration.units, null];
    
    // Get the existing vertical offsets (if any)
    const verticalOffsets = [...(configuration.verticalOffsets || [])];
    
    // Get the existing door position overrides (if any)
    const doorPositionOverrides = [...(configuration.doorPositionOverrides || [])];
    
    // Ensure the arrays are the right size
    while (verticalOffsets.length < configuration.unitCount) {
      verticalOffsets.push(0);
    }
    
    while (doorPositionOverrides.length < configuration.unitCount) {
      doorPositionOverrides.push(null);
    }
    
    // Add a 0 offset at the end
    const newVerticalOffsets = [...verticalOffsets, 0];
    
    // Add a null door position override at the end
    const newDoorPositionOverrides = [...doorPositionOverrides, null];
    
    set({
      configuration: {
        unitCount: configuration.unitCount + 1,
        units: newUnits,
        verticalOffsets: newVerticalOffsets,
        doorPositionOverrides: newDoorPositionOverrides,
      }
    });
  },
  
  // Delete a lot at a specific position
  deleteLot: (index) => {
    const { configuration } = get();
    
    // Only proceed if there's at least one unit
    if (configuration.unitCount <= 1) {
      get().showModal(
        'Cannot Delete',
        'Your configuration must have at least one lot.',
        () => get().hideModal()
      );
      return;
    }
    
    const newUnits = [...configuration.units];
    newUnits.splice(index, 1); // Remove the unit at specified index
    
    // Handle vertical offsets
    const verticalOffsets = [...(configuration.verticalOffsets || [])];
    
    // Handle door position overrides
    const doorPositionOverrides = [...(configuration.doorPositionOverrides || [])];
    
    // Ensure the arrays are the right size before splicing
    while (verticalOffsets.length < configuration.unitCount) {
      verticalOffsets.push(0);
    }
    
    while (doorPositionOverrides.length < configuration.unitCount) {
      doorPositionOverrides.push(null);
    }
    
    // Now that we're sure the arrays have the right size, we can safely splice
    if (index < verticalOffsets.length) {
      verticalOffsets.splice(index, 1);
    }
    
    if (index < doorPositionOverrides.length) {
      doorPositionOverrides.splice(index, 1);
    }
    
    set({
      configuration: {
        unitCount: configuration.unitCount - 1,
        units: newUnits,
        verticalOffsets: verticalOffsets,
        doorPositionOverrides: doorPositionOverrides,
      },
      // Clear selection if we're deleting the selected lot or update it if needed
      selectedLotIndex: (() => {
        const currentSelected = get().selectedLotIndex;
        if (currentSelected === null) return null;
        if (currentSelected === index) return null;
        return currentSelected > index ? currentSelected - 1 : currentSelected;
      })()
    });
  },
  
  // Select a lot for inspection
  setSelectedLotIndex: (index) => {
    set({ selectedLotIndex: index });
  },
  
  savePreset: async (name) => {
    const { configuration, selectedPresetId } = get();
    
    try {
      if (selectedPresetId) {
        // Update existing preset
        clientStorage.updatePreset(selectedPresetId, {
          name: name,
          configuration
        });
      } else {
        // Create a new preset
        clientStorage.createPreset({
          name,
          configuration
        });
      }
      
      get().fetchPresets();
    } catch (error) {
      console.error('Error saving preset:', error);
    }
  },
  
  loadPreset: (presetId) => {
    const { presets } = get();
    const preset = presets.find(p => p.id === presetId);
    
    if (preset) {
      set({
        configuration: preset.configuration,
        selectedPresetId: presetId,
      });
    }
  },
  
  deletePreset: async (presetId) => {
    try {
      clientStorage.deletePreset(presetId);
      
      // Clear the selected preset if we're deleting the currently selected one
      if (get().selectedPresetId === presetId) {
        set({ selectedPresetId: null });
      }
      
      // Refresh the presets list
      get().fetchPresets();
    } catch (error) {
      console.error('Error deleting preset:', error);
    }
  },
  
  setSelectedPresetId: (id) => set({ selectedPresetId: id }),
  
  showUnitForm: (isEditing = false, unitId = 0) => {
    const { units } = get();
    
    if (isEditing && unitId) {
      const unit = units.find(u => u.id === unitId);
      if (unit) {
        set({
          isUnitFormVisible: true,
          unitForm: {
            name: unit.name,
            color: unit.color,
            width: unit.width,
            length: unit.length,
            doorPosition: unit.doorPosition,
            rooms: unit.rooms,
          },
          editingUnitId: unitId,
        });
      }
    } else {
      set({
        isUnitFormVisible: true,
        unitForm: {
          name: '',
          color: '#3B82F6',
          width: 20,
          length: 40,
          doorPosition: 'left',
          rooms: [],
        },
        editingUnitId: null,
      });
    }
  },
  
  hideUnitForm: () => set({
    isUnitFormVisible: false,
    editingUnitId: null,
  }),
  
  updateUnitForm: (field, value) => {
    const { unitForm } = get();
    set({
      unitForm: {
        ...unitForm,
        [field]: value,
      }
    });
  },
  
  saveUnit: async () => {
    const { unitForm, editingUnitId } = get();
    
    try {
      if (editingUnitId) {
        // Update existing unit
        clientStorage.updateUnit(editingUnitId, unitForm);
      } else {
        // Create new unit
        clientStorage.createUnit(unitForm);
      }
      
      get().fetchUnits();
      set({
        isUnitFormVisible: false,
        editingUnitId: null,
      });
    } catch (error) {
      console.error('Error saving unit:', error);
    }
  },
  
  deleteUnit: (unitId) => {
    const { configuration } = get();
    
    // Check if unit is in use
    const usageCount = configuration.units.filter(id => id === unitId).length;
    
    if (usageCount > 0) {
      // Show confirmation modal
      get().showModal(
        'Confirm Deletion',
        `This unit is used in ${usageCount} configuration slot${usageCount !== 1 ? 's' : ''}. Deleting it will replace with unassigned units.`,
        async () => {
          // Replace with unassigned units
          const newUnits = configuration.units.map(id => id === unitId ? null : id);
          
          try {
            clientStorage.deleteUnit(unitId);
            
            get().fetchUnits();
            set({
              configuration: {
                ...configuration,
                units: newUnits,
              }
            });
          } catch (error) {
            console.error('Error deleting unit:', error);
          }
          
          get().hideModal();
        }
      );
    } else {
      // Delete directly
      try {
        clientStorage.deleteUnit(unitId);
        get().fetchUnits();
      } catch (error) {
        console.error('Error deleting unit:', error);
      }
    }
  },
  
  showModal: (title, message, onConfirm) => set({
    modal: {
      isOpen: true,
      title,
      message,
      onConfirm,
    }
  }),
  
  hideModal: () => set({
    modal: {
      ...get().modal,
      isOpen: false,
      onConfirm: null,
    }
  }),
  
  setScaleRatio: (ratio) => set({ scaleRatio: ratio }),
  
  // File import/export
  exportData: () => {
    const data = clientStorage.exportData();
    FileStorageManager.downloadJSON(data.units, data.presets);
  },
  
  importData: async () => {
    try {
      const data = await FileStorageManager.uploadJSON();
      clientStorage.importData(data);
      
      // Refresh the store
      get().fetchUnits();
      get().fetchPresets();
      
      set({ selectedPresetId: null }); // Clear selection after import
      
      // Show success message
      get().showModal(
        'Import Successful',
        `Successfully imported ${data.units.length} units and ${data.presets.length} presets.`,
        () => get().hideModal()
      );
    } catch (error) {
      console.error('Import failed:', error);
      get().showModal(
        'Import Failed',
        `Failed to import data: ${error instanceof Error ? error.message : 'Unknown error'}`,
        () => get().hideModal()
      );
    }
  },
  
  // Split canvas actions
  enterSplitCanvasMode: (unit) => {
    set({ 
      isSplitCanvasMode: true, 
      editingUnitInCanvas: unit,
      selectedLotIndex: null, // Clear lot selection when entering split mode
      selectedRoomId: null // Clear room selection
    });
  },
  
  exitSplitCanvasMode: () => {
    set({ 
      isSplitCanvasMode: false, 
      editingUnitInCanvas: null,
      selectedRoomId: null,
      isDrawingRoom: false,
      drawingStart: null
    });
  },
  
  // Room management
  selectRoom: (roomId: string | null) => {
    set({ selectedRoomId: roomId });
  },
  
  startDrawingRoom: (x: number, y: number) => {
    set({ 
      isDrawingRoom: true, 
      drawingStart: { x, y },
      selectedRoomId: null 
    });
  },
  
  finishDrawingRoom: (endX: number, endY: number) => {
    const { drawingStart, editingUnitInCanvas } = get();
    if (!drawingStart || !editingUnitInCanvas) return;
    
    const x = Math.min(drawingStart.x, endX);
    const y = Math.min(drawingStart.y, endY);
    const width = Math.abs(endX - drawingStart.x);
    const height = Math.abs(endY - drawingStart.y);
    
    // Don't create rooms that are too small
    if (width < 1 || height < 1) {
      set({ isDrawingRoom: false, drawingStart: null });
      return;
    }
    
    const newRoom: Room = {
      id: Date.now().toString(),
      x,
      y,
      width,
      height,
      label: `Room ${editingUnitInCanvas.rooms.length + 1}`
    };
    
    // Check for overlaps with existing rooms
    const overlaps = editingUnitInCanvas.rooms.some(room => 
      !(newRoom.x + newRoom.width <= room.x || 
        room.x + room.width <= newRoom.x || 
        newRoom.y + newRoom.height <= room.y || 
        room.y + room.height <= newRoom.y)
    );
    
    if (overlaps) {
      set({ isDrawingRoom: false, drawingStart: null });
      return;
    }
    
    const updatedUnit = {
      ...editingUnitInCanvas,
      rooms: [...editingUnitInCanvas.rooms, newRoom]
    };
    
    // Calculate new unit dimensions
    const { width: unitWidth, length: unitLength } = get().calculateUnitDimensions(updatedUnit.rooms);
    updatedUnit.width = unitWidth;
    updatedUnit.length = unitLength;
    
    set({ 
      editingUnitInCanvas: updatedUnit,
      isDrawingRoom: false, 
      drawingStart: null 
    });
    
    // Update the unit in the backend
    get().updateUnitRooms(updatedUnit.id, updatedUnit.rooms);
  },
  
  cancelDrawingRoom: () => {
    set({ isDrawingRoom: false, drawingStart: null });
  },
  
  deleteRoom: (roomId: string) => {
    const { editingUnitInCanvas } = get();
    if (!editingUnitInCanvas) return;
    
    const updatedRooms = editingUnitInCanvas.rooms.filter(room => room.id !== roomId);
    const updatedUnit = {
      ...editingUnitInCanvas,
      rooms: updatedRooms
    };
    
    // Calculate new unit dimensions
    const { width: unitWidth, length: unitLength } = get().calculateUnitDimensions(updatedRooms);
    updatedUnit.width = unitWidth;
    updatedUnit.length = unitLength;
    
    set({ 
      editingUnitInCanvas: updatedUnit,
      selectedRoomId: null 
    });
    
    // Update the unit in the backend
    get().updateUnitRooms(updatedUnit.id, updatedRooms);
  },
  
  moveRoom: (roomId: string, direction: 'up' | 'down' | 'left' | 'right') => {
    const { editingUnitInCanvas } = get();
    if (!editingUnitInCanvas) return;
    
    const room = editingUnitInCanvas.rooms.find(r => r.id === roomId);
    if (!room) return;
    
    let newX = room.x;
    let newY = room.y;
    
    switch (direction) {
      case 'up':
        newY = Math.max(0, newY - 1);
        break;
      case 'down':
        newY = newY + 1;
        break;
      case 'left':
        newX = Math.max(0, newX - 1);
        break;
      case 'right':
        newX = newX + 1;
        break;
    }
    
    const movedRoom = { ...room, x: newX, y: newY };
    
    // Check for overlaps with other rooms
    const overlaps = editingUnitInCanvas.rooms.some(r => 
      r.id !== roomId && 
      !(movedRoom.x + movedRoom.width <= r.x || 
        r.x + r.width <= movedRoom.x || 
        movedRoom.y + movedRoom.height <= r.y || 
        r.y + r.height <= movedRoom.y)
    );
    
    if (overlaps) return; // Don't move if it would overlap
    
    const updatedRooms = editingUnitInCanvas.rooms.map(r => 
      r.id === roomId ? movedRoom : r
    );
    
    const updatedUnit = {
      ...editingUnitInCanvas,
      rooms: updatedRooms
    };
    
    // Calculate new unit dimensions
    const { width: unitWidth, length: unitLength } = get().calculateUnitDimensions(updatedRooms);
    updatedUnit.width = unitWidth;
    updatedUnit.length = unitLength;
    
    set({ editingUnitInCanvas: updatedUnit });
    
    // Update the unit in the backend
    get().updateUnitRooms(updatedUnit.id, updatedRooms);
  },
  
  calculateUnitDimensions: (rooms: Room[]) => {
    if (rooms.length === 0) {
      return { width: 10, length: 10 }; // Default minimum size
    }
    
    const maxX = Math.max(...rooms.map(r => r.x + r.width));
    const maxY = Math.max(...rooms.map(r => r.y + r.height));
    
    return { width: maxX, length: maxY };
  },
  
  updateUnitRooms: async (unitId: number, rooms: Room[]) => {
    try {
      const unit = get().units.find(u => u.id === unitId);
      if (!unit) return;
      
      const { width, length } = get().calculateUnitDimensions(rooms);
      
      clientStorage.updateUnit(unitId, {
        rooms,
        width,
        length
      });
      
      // Update the unit in the store
      const updatedUnits = get().units.map(u => 
        u.id === unitId ? { ...u, rooms, width, length } : u
      );
      
      set({ units: updatedUnits });
    } catch (error) {
      console.error('Error updating unit rooms:', error);
    }
  },
}));

export default useConfiguratorStore;

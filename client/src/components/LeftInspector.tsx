import React, { useState, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import useConfiguratorStore from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Download, Upload } from 'lucide-react';

const LeftInspector: React.FC = () => {
  const { toast } = useToast();
  const [presetName, setPresetName] = useState('');
  const [isNamingPreset, setIsNamingPreset] = useState(false);
  
  const {
    configuration,
    units,
    presets,
    selectedPresetId,
    setUnitCount,
    assignUnit,
    savePreset,
    loadPreset,
    deletePreset,
    setSelectedPresetId,
    leftPanelWidth,
    showModal,
    exportData,
    importData,
  } = useConfiguratorStore();
  
  const handleUnitCountChange = (e: ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value);
    if (count >= 1 && count <= 10) {
      setUnitCount(count);
    }
  };
  
  const handleUnitAssignment = (index: number, unitId: string) => {
    assignUnit(index, unitId && unitId !== "null" ? parseInt(unitId) : null);
  };
  
  const handleSavePreset = () => {
    // If a preset is already selected, prompt the user to confirm overwriting it
    if (selectedPresetId) {
      const selectedPreset = presets.find(p => p.id === selectedPresetId);
      if (selectedPreset) {
        showModal(
          'Update Preset',
          `Do you want to update the existing preset "${selectedPreset.name}" with the current configuration?`,
          async () => {
            await savePreset(selectedPreset.name);
            toast({
              title: "Success",
              description: `Preset "${selectedPreset.name}" updated successfully`,
              duration: 2000, // Auto-dismiss after 2 seconds
            });
          }
        );
        return;
      }
    }
    
    // If no preset is selected, prompt for a new name
    setIsNamingPreset(true);
  };
  
  const confirmSavePreset = async () => {
    if (!presetName) {
      toast({
        title: "Error",
        description: "Preset name is required",
        variant: "destructive",
        duration: 3000, // Auto-dismiss after 3 seconds (slightly longer for errors)
      });
      return;
    }
    
    await savePreset(presetName);
    setPresetName('');
    setIsNamingPreset(false);
    
    toast({
      title: "Success",
      description: "Preset saved successfully",
      duration: 2000, // Auto-dismiss after 2 seconds
    });
  };
  
  const handleLoadPreset = () => {
    if (selectedPresetId) {
      loadPreset(selectedPresetId);
      toast({
        title: "Success",
        description: "Preset loaded successfully",
        duration: 2000, // Auto-dismiss after 2 seconds
      });
    } else {
      toast({
        title: "Error",
        description: "Please select a preset first",
        variant: "destructive",
        duration: 3000, // Auto-dismiss after 3 seconds
      });
    }
  };
  
  const handleDeletePreset = (presetId: number, presetName: string) => {
    showModal(
      'Delete Preset',
      `Are you sure you want to delete the preset "${presetName}"? This action cannot be undone.`,
      async () => {
        await deletePreset(presetId);
        toast({
          title: "Success",
          description: "Preset deleted successfully",
        });
      }
    );
  };
  
  return (
    <div 
      id="left-inspector" 
      className="bg-white border-r border-gray-200 flex flex-col h-full shadow-sm z-10"
      style={{ width: `${leftPanelWidth}px` }}
    >
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="font-medium text-gray-800">Unit Configuration</h2>
        <button className="text-gray-500 hover:text-gray-700">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-4">
          <label htmlFor="unit-count" className="block text-sm font-medium text-gray-700 mb-1">
            Number of Units (1-10)
          </label>
          <div className="flex items-center">
            <Input 
              type="number" 
              id="unit-count" 
              min={1} 
              max={10} 
              value={configuration.unitCount} 
              onChange={handleUnitCountChange}
              className="block w-full"
            />
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit Assignment</label>
          
          {Array.from({ length: configuration.unitCount }).map((_, index) => (
            <div key={index} className="flex items-center mb-2 p-2 bg-gray-50 rounded-md">
              <span className="text-sm font-medium text-gray-500 w-8">{index + 1}</span>
              <Select
                value={configuration.units[index] !== null ? configuration.units[index]?.toString() : 'null'}
                onValueChange={(value) => handleUnitAssignment(index, value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null">Unassigned</SelectItem>
                  {units.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id.toString()}>
                      {unit.name} ({unit.color})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>
      
      {/* Preset Panel */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Configuration Presets</h3>
        
        {isNamingPreset ? (
          <div className="mb-3 space-y-2">
            <Input
              type="text"
              placeholder="Enter preset name"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className="w-full"
            />
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" onClick={confirmSavePreset}>Save</Button>
              <Button size="sm" variant="outline" onClick={() => setIsNamingPreset(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 mb-3">
            <Button 
              size="sm"
              variant="outline"
              onClick={handleSavePreset}
              className="col-span-1"
            >
              Save
            </Button>
            <Button 
              size="sm"
              variant="outline"
              onClick={handleLoadPreset}
              className="col-span-1"
            >
              Load
            </Button>
            <Button 
              size="sm"
              variant="outline"
              onClick={() => {
                if (selectedPresetId) {
                  const selectedPreset = presets.find(p => p.id === selectedPresetId);
                  if (selectedPreset) {
                    handleDeletePreset(selectedPreset.id, selectedPreset.name);
                  }
                } else {
                  toast({
                    title: "Error",
                    description: "Please select a preset to delete",
                    variant: "destructive",
                  });
                }
              }}
              className="col-span-1"
              disabled={!selectedPresetId}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
        
        <div className="mt-3">
          <Select
            value={selectedPresetId?.toString() || 'none'}
            onValueChange={(value) => setSelectedPresetId(value && value !== 'none' ? parseInt(value) : null)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a preset" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No preset selected</SelectItem>
              {presets.map((preset) => (
                <SelectItem key={preset.id} value={preset.id.toString()}>
                  {preset.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {/* Import/Export Section */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Data Management</h3>
          <div className="space-y-2">
            <Button
              onClick={exportData}
              variant="outline"
              className="w-full justify-start"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button
              onClick={importData}
              variant="outline"
              className="w-full justify-start"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Data
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeftInspector;

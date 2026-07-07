import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeftIcon } from 'lucide-react';
import useConfiguratorStore from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

const UnitForm: React.FC = () => {
  const { toast } = useToast();
  
  const {
    unitForm,
    editingUnitId,
    updateUnitForm,
    saveUnit,
    hideUnitForm
  } = useConfiguratorStore();
  
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateUnitForm('name', e.target.value);
  };
  
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateUnitForm('color', e.target.value);
  };
  
  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateUnitForm('width', parseInt(e.target.value) || 0);
  };
  
  const handleLengthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateUnitForm('length', parseInt(e.target.value) || 0);
  };
  
  const handleDoorPositionChange = (value: string) => {
    updateUnitForm('doorPosition', value);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!unitForm.name) {
      toast({
        title: "Validation Error",
        description: "Unit name is required",
        variant: "destructive",
      });
      return;
    }
    
    // Width and length are now calculated from rooms, so no validation needed
    
    await saveUnit();
    toast({
      title: "Success",
      description: `Unit ${editingUnitId ? 'updated' : 'created'} successfully`,
    });
  };
  
  return (
    <div id="unit-form" className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center">
        <button 
          className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 mr-3"
          onClick={hideUnitForm}
          title="Back to Unit Catalog"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <h2 className="font-medium text-gray-800">
          {editingUnitId ? 'Edit Unit' : 'Create New Unit'}
        </h2>
      </div>
      
      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="unit-name" className="text-sm font-medium text-gray-700">Unit Name</Label>
            <Input 
              type="text" 
              id="unit-name"
              placeholder="e.g. A, B, 1, 2..."
              value={unitForm.name}
              onChange={handleNameChange}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="unit-color" className="text-sm font-medium text-gray-700">Color</Label>
            <div className="flex mt-1">
              <Input 
                type="color" 
                id="unit-color"
                value={unitForm.color}
                onChange={handleColorChange}
                className="h-10 w-16 p-1 cursor-pointer"
              />
              <Input 
                type="text" 
                value={unitForm.color}
                onChange={handleColorChange}
                className="flex-1 ml-2"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="unit-width" className="text-sm font-medium text-gray-700">Width (ft)</Label>
              <Input 
                type="number" 
                id="unit-width"
                min={1}
                value={unitForm.width}
                onChange={handleWidthChange}
                className="mt-1 bg-gray-50"
                readOnly
                disabled
              />
              <p className="text-xs text-gray-500 mt-1">Calculated from rooms</p>
            </div>
            <div>
              <Label htmlFor="unit-length" className="text-sm font-medium text-gray-700">Length (ft)</Label>
              <Input 
                type="number" 
                id="unit-length"
                min={1}
                value={unitForm.length}
                onChange={handleLengthChange}
                className="mt-1 bg-gray-50"
                readOnly
                disabled
              />
              <p className="text-xs text-gray-500 mt-1">Calculated from rooms</p>
            </div>
          </div>
          
          <div>
            <Label htmlFor="door-position" className="text-sm font-medium text-gray-700">Door Position</Label>
            <Select 
              value={unitForm.doorPosition || 'left'} 
              onValueChange={handleDoorPositionChange}
            >
              <SelectTrigger id="door-position" className="mt-1">
                <SelectValue placeholder="Select door position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Action buttons */}
          <div className="pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-3">
              <Button type="submit" className="w-full">
                Save Unit
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full"
                onClick={hideUnitForm}
              >
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnitForm;

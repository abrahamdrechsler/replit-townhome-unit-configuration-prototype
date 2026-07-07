import React from 'react';
import { PlusIcon, Trash2Icon, LayoutGridIcon, PenToolIcon } from 'lucide-react';
import useConfiguratorStore from '@/lib/store';
import UnitForm from './UnitForm';

const RightInspector: React.FC = () => {
  const {
    units,
    configuration,
    isUnitFormVisible,
    showUnitForm,
    deleteUnit,
    rightPanelWidth,
    selectedLotIndex,
    setSelectedLotIndex,
    deleteLot,
    assignUnit,
    setVerticalOffset,
    setDoorPositionOverride,
    enterSplitCanvasMode,
    exitSplitCanvasMode,
    isSplitCanvasMode
  } = useConfiguratorStore();
  
  // Determine if we're showing lot inspector or unit catalog
  const isShowingLotInspector = selectedLotIndex !== null;
  
  // Get information about the selected lot if there is one
  const selectedLot = isShowingLotInspector ? {
    index: selectedLotIndex,
    position: selectedLotIndex + 1,
    unitId: configuration.units[selectedLotIndex],
    unit: configuration.units[selectedLotIndex] !== null 
      ? units.find(u => u.id === configuration.units[selectedLotIndex]) 
      : null
  } : null;

  return (
    <div 
      id="right-inspector" 
      className="bg-white border-l border-gray-200 flex flex-col h-full shadow-sm z-10"
      style={{ width: `${rightPanelWidth}px` }}
    >
      {isUnitFormVisible ? (
        // Full Height Unit Form
        <UnitForm />
      ) : isSplitCanvasMode ? (
        // Split Canvas Mode - Show Exit Button
        <>
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="font-medium text-gray-800">Unit Inspector</h2>
            <button 
              className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              onClick={() => exitSplitCanvasMode()}
              title="Exit Split View"
            >
              <LayoutGridIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 p-4 text-center text-gray-500">
            <p>Split canvas mode is active.</p>
            <p className="text-sm mt-1">Use the unit inspector on the left to edit the layout.</p>
          </div>
        </>
      ) : isShowingLotInspector ? (
        // Lot Inspector
        <>
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="font-medium text-gray-800">Lot Inspector</h2>
            <div className="flex space-x-1">
              <button 
                className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                onClick={() => setSelectedLotIndex(null)}
                title="Return to Unit Catalog"
              >
                <LayoutGridIcon className="h-5 w-5" />
              </button>
              <button 
                className="p-1 rounded-full text-red-500 hover:bg-red-50"
                onClick={() => {
                  deleteLot(selectedLotIndex);
                  setSelectedLotIndex(null);
                }}
                title="Delete this lot"
              >
                <Trash2Icon className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Position</h3>
              <div className="bg-gray-100 py-2 px-3 rounded-md text-gray-800">
                Lot {selectedLot?.position} of {configuration.unitCount}
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Assigned Unit</h3>
              <select
                className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedLot?.unitId || ""}
                onChange={(e) => assignUnit(selectedLotIndex, e.target.value ? parseInt(e.target.value) : null)}
              >
                <option value="">Unassigned</option>
                {units.map(unit => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name} ({unit.width}ft × {unit.length}ft)
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Vertical Offset</h3>
              <div className="flex items-center">
                <input
                  type="number"
                  className="w-20 border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mr-2"
                  min="-20"
                  max="20"
                  step="1"
                  value={(configuration.verticalOffsets || [])[selectedLotIndex] || 0}
                  onChange={(e) => setVerticalOffset(selectedLotIndex, Number(e.target.value))}
                />
                <span className="text-gray-700">ft</span>
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Door Position</h3>
              <div className="flex items-center">
                <select
                  className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mr-2"
                  value={(configuration.doorPositionOverrides || [])[selectedLotIndex] || 'default'}
                  onChange={(e) => {
                    const value = e.target.value === 'default' ? null : e.target.value;
                    setDoorPositionOverride(selectedLotIndex, value);
                  }}
                >
                  <option value="default">Default (from catalog)</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
                
                {/* Clear button to reset to default */}
                {(configuration.doorPositionOverrides || [])[selectedLotIndex] && (
                  <button
                    className="text-xs text-blue-500 hover:text-blue-700"
                    onClick={() => setDoorPositionOverride(selectedLotIndex, null)}
                  >
                    Clear
                  </button>
                )}
              </div>
              
              <div className="mt-1 text-xs text-gray-500">
                <p>Override the door position for this lot only.</p>
                {selectedLot?.unit && (
                  <p>Catalog setting: <span className="font-medium">{selectedLot.unit.doorPosition}</span></p>
                )}
              </div>
            </div>
            
            {selectedLot?.unit && (
              <div className="mb-4 bg-white border border-gray-200 rounded-md shadow-sm p-3">
                <div className="flex items-center mb-2">
                  <div 
                    className="w-4 h-4 rounded-sm mr-2" 
                    style={{ backgroundColor: selectedLot.unit.color }}
                  ></div>
                  <h3 className="font-medium text-gray-800">Unit {selectedLot.unit.name}</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Width:</span>
                    <span className="font-medium ml-1">{selectedLot.unit.width} ft</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Length:</span>
                    <span className="font-medium ml-1">{selectedLot.unit.length} ft</span>
                  </div>
                </div>
              </div>
            )}
            
            {!selectedLot?.unit && (
              <div className="text-center text-gray-500 py-8 border border-dashed border-gray-300 rounded-md">
                <p>No unit assigned to this lot.</p>
                <p className="text-sm mt-1">Select a unit from the dropdown above.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        // Unit Catalog (default view)
        <>
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="font-medium text-gray-800">Unit Catalog</h2>
            <button 
              className="p-1 rounded-full text-blue-500 hover:bg-blue-50"
              onClick={() => showUnitForm(false)}
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            {units.map((unit) => (
              <div key={unit.id} className="mb-4 bg-white border border-gray-200 rounded-md shadow-sm p-3">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded-sm mr-2" 
                      style={{ backgroundColor: unit.color }}
                    ></div>
                    <h3 className="font-medium text-gray-800">Unit {unit.name}</h3>
                  </div>
                  <div className="flex space-x-1">
                    <button 
                      className="p-1 text-gray-500 hover:text-green-500"
                      onClick={() => enterSplitCanvasMode(unit)}
                      title="Edit Layout"
                    >
                      <PenToolIcon className="h-4 w-4" />
                    </button>
                    <button 
                      className="p-1 text-gray-500 hover:text-blue-500"
                      onClick={() => showUnitForm(true, unit.id)}
                      title="Edit Unit"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    <button 
                      className="p-1 text-gray-500 hover:text-red-500"
                      onClick={() => deleteUnit(unit.id)}
                      title="Delete Unit"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Width:</span>
                    <span className="font-medium ml-1">{unit.width} ft</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Length:</span>
                    <span className="font-medium ml-1">{unit.length} ft</span>
                  </div>
                </div>
              </div>
            ))}
            
            {units.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <p>No units defined yet.</p>
                <button 
                  className="mt-2 text-blue-500 hover:text-blue-700"
                  onClick={() => showUnitForm(false)}
                >
                  Create your first unit
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default RightInspector;

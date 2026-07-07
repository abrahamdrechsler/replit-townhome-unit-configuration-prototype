import React, { useRef, useState, useEffect } from 'react';
import useConfiguratorStore from '@/lib/store';
import { PlusCircle, ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';

// Component for lot controls (navigation arrows)
const LotControls: React.FC<{
  index: number;
  isLast: boolean;
  moveLot: (direction: 'left' | 'right') => void;
  changeUnitType: (direction: 'up' | 'down') => void;
}> = ({ index, isLast, moveLot, changeUnitType }) => {
  return (
    <div className="absolute -bottom-14 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
      {/* Vertical controls for unit type cycling */}
      <div className="flex justify-center space-x-2 mb-1">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            changeUnitType('up');
          }}
          className="p-1 rounded-full bg-blue-100 hover:bg-blue-200"
          title="Previous unit type"
        >
          <ArrowUp className="h-4 w-4 text-blue-600" />
        </button>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            changeUnitType('down');
          }}
          className="p-1 rounded-full bg-blue-100 hover:bg-blue-200"
          title="Next unit type"
        >
          <ArrowDown className="h-4 w-4 text-blue-600" />
        </button>
      </div>
      
      {/* Horizontal controls for position */}
      <div className="flex items-center space-x-2">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            moveLot('left');
          }}
          disabled={index === 0}
          className={`p-1 rounded-full bg-blue-100 hover:bg-blue-200 ${index === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Move left"
        >
          <ArrowLeft className="h-4 w-4 text-blue-600" />
        </button>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            moveLot('right');
          }}
          disabled={isLast}
          className={`p-1 rounded-full bg-blue-100 hover:bg-blue-200 ${isLast ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Move right"
        >
          <ArrowRight className="h-4 w-4 text-blue-600" />
        </button>
      </div>
    </div>
  );
};

// Helper function to get a color with reduced opacity for fill
const getUnitFillColor = (color: string, opacity: number = 0.2): string => {
  // Convert hex to rgba
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return color;
};

// Door entity with exact specified measurements:
// - Vertical line starts at position (12",0") and extends up to (12",36") for left position
// - Vertical line can be mirrored to right side based on doorPosition property
// - Quarter arc from the top of the vertical line to floor level, with appropriate mirroring
const DoorSwing: React.FC<{
  unitWidth: number;
  scaleRatio: number;
  doorPosition?: string; // 'left' (default) or 'right'
}> = ({ unitWidth, scaleRatio, doorPosition = 'left' }) => {
  // Fixed measurements in feet
  const doorOffsetFromEdge = 1; // 12 inches (1 foot) from wall edge
  const doorHeight = 3;         // 36 inches (3 feet) tall vertical line
  const arcLength = 3;          // 36 inches horizontal span (from doorPosition to end)
  
  // Calculate the door position based on specified doorPosition (left or right)
  let doorPositionX: number;
  let arcEndX: number;
  
  if (doorPosition === 'left') {
    // Left door - standard configuration
    doorPositionX = doorOffsetFromEdge;
    arcEndX = doorPositionX + arcLength;
  } else {
    // Right door - mirror the configuration
    doorPositionX = unitWidth - doorOffsetFromEdge;
    arcEndX = doorPositionX - arcLength;
  }
  
  // Convert to pixels based on scale ratio
  const doorPositionXPx = doorPositionX * scaleRatio;
  const doorHeightPx = doorHeight * scaleRatio;
  const arcEndXPx = arcEndX * scaleRatio;
  
  // Arc radius in pixels (horizontal distance between door and arc end)
  const arcRadius = Math.abs(doorPositionXPx - arcEndXPx);
  
  // Light gray color for all door elements
  const doorColor = '#888888';
  
  // Line thickness
  const lineThickness = 1.5;
  
  return (
    <div className="absolute bottom-0 left-0 pointer-events-none">
      {/* Draw door using a single SVG element for better control */}
      <svg
        width={unitWidth * scaleRatio}
        height={doorHeightPx}
        className="absolute bottom-0 left-0"
      >
        {/* Vertical line extending from floor up to door height */}
        <line
          x1={doorPositionXPx}
          y1={doorHeightPx}
          x2={doorPositionXPx}
          y2={0}
          stroke={doorColor}
          strokeWidth={lineThickness}
        />
        
        {/* Arc from the top of the vertical line to floor level - direction depends on door position */}
        {doorPosition === 'left' ? (
          <path
            d={`M ${doorPositionXPx} 0 A ${arcRadius} ${arcRadius} 0 0 1 ${arcEndXPx} ${doorHeightPx}`}
            fill="none"
            stroke={doorColor}
            strokeWidth={lineThickness}
          />
        ) : (
          <path
            d={`M ${doorPositionXPx} 0 A ${arcRadius} ${arcRadius} 0 0 0 ${arcEndXPx} ${doorHeightPx}`}
            fill="none"
            stroke={doorColor}
            strokeWidth={lineThickness}
          />
        )}
      </svg>
    </div>
  );
};

const Canvas: React.FC = () => {
  const {
    units,
    configuration,
    unassignedUnit,
    scaleRatio,
    insertUnitAtStart,
    insertUnitAt,
    insertUnitAtEnd,
    setSelectedLotIndex,
    selectedLotIndex,
    reorderLots,
    setVerticalOffset
  } = useConfiguratorStore();
  
  // Ensure verticalOffsets exists and has the right length
  const verticalOffsets = configuration.verticalOffsets || [];
  
  const canvasRef = useRef<HTMLDivElement>(null);
  
  // Move the selected lot one position to the left or right
  const moveLot = (direction: 'left' | 'right') => {
    if (selectedLotIndex === null) {
      return; // No lot selected
    }
    
    if (direction === 'left' && selectedLotIndex > 0) {
      // Move left (swap with previous lot)
      reorderLots(selectedLotIndex, selectedLotIndex - 1);
    } else if (direction === 'right' && selectedLotIndex < configuration.unitCount - 1) {
      // Move right (swap with next lot)
      reorderLots(selectedLotIndex, selectedLotIndex + 1);
    }
  };
  
  // Function to cycle through unit types
  const changeUnitType = (direction: 'up' | 'down') => {
    if (selectedLotIndex === null) {
      return; // No lot selected
    }
    
    // If no units are available, we can't change the type
    if (units.length === 0) {
      return;
    }
    
    // Sort units to match the catalog order in the right inspector
    const sortedUnits = [...units];
    
    // Get the current unit ID for the selected lot
    const currentUnitId = configuration.units[selectedLotIndex];
    
    // Find the index of the current unit in the sorted list
    let currentIndex = -1;
    if (currentUnitId !== null) {
      currentIndex = sortedUnits.findIndex(unit => unit.id === currentUnitId);
    }
    
    // Calculate the new index based on direction
    let newIndex;
    
    // Special case for unassigned units (currentIndex === -1):
    // - If going up, go to the last unit
    // - If going down, go to the first unit
    if (currentIndex === -1) {
      if (direction === 'up') {
        newIndex = sortedUnits.length - 1; // Assign the last unit
      } else {
        newIndex = 0; // Assign the first unit
      }
    } else {
      // Normal cycling behavior for already assigned units
      if (direction === 'up') {
        // Move up in the list (to the previous unit)
        newIndex = currentIndex - 1;
        // If we're at the top, cycle to unassigned (null)
        if (newIndex < 0) {
          newIndex = -1; // Set to unassigned
        }
      } else {
        // Move down in the list (to the next unit)
        newIndex = currentIndex + 1;
        // If we're past the end, cycle back to unassigned (null)
        if (newIndex >= sortedUnits.length) {
          newIndex = -1; // Set to unassigned
        }
      }
    }
    
    // Assign the new unit ID (or null for unassigned)
    const newUnitId = newIndex === -1 ? null : sortedUnits[newIndex].id;
    const { assignUnit } = useConfiguratorStore.getState();
    assignUnit(selectedLotIndex, newUnitId);
  };
  
  // Function to adjust vertical offset for selected lot with up/down arrow keys
  const adjustVerticalOffset = (direction: 'up' | 'down') => {
    if (selectedLotIndex === null) {
      return; // No lot selected
    }
    
    // Get current vertical offset for this lot
    const currentOffset = verticalOffsets[selectedLotIndex] || 0;
    
    // Adjust offset by 1 foot in the specified direction
    // Up arrow decreases the value (moves unit up in canvas)
    // Down arrow increases the value (moves unit down in canvas)
    const newOffset = direction === 'up' ? currentOffset - 1 : currentOffset + 1;
    
    // Apply the new offset to the store
    setVerticalOffset(selectedLotIndex, newOffset);
  };
  
  // Add keyboard event listeners for navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        // Don't capture keys when user is typing in a form field
        return;
      }
      
      if (selectedLotIndex !== null) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          moveLot('left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          moveLot('right');
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          adjustVerticalOffset('up'); // Move unit up (negative offset)
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          adjustVerticalOffset('down'); // Move unit down (positive offset)
        } else if (e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          changeUnitType('down'); // Cycle to next unit type on spacebar
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedLotIndex, configuration.unitCount, units, configuration.units, verticalOffsets]);
  
  // Function to handle mouse down on a lot (for drag)
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [draggedLotIndex, setDraggedLotIndex] = useState<number | null>(null);
  
  const handleMouseDown = (e: React.MouseEvent, index: number) => {
    // Only allow left mouse button
    if (e.button !== 0) return;
    
    // Set selected lot
    setSelectedLotIndex(index);
    
    // Initialize drag state
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDraggedLotIndex(index);
    
    // Add event listeners for drag operations
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    // Prevent text selection during drag
    e.preventDefault();
  };
  
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || draggedLotIndex === null) return;
    
    // Determine the drag distance
    const dragDistance = e.clientX - dragStartX;
    
    // We'll use a threshold of 50px for moving the lot
    if (Math.abs(dragDistance) > 50) {
      if (dragDistance < 0 && draggedLotIndex > 0) {
        // Move left
        reorderLots(draggedLotIndex, draggedLotIndex - 1);
        setDraggedLotIndex(draggedLotIndex - 1);
        setDragStartX(e.clientX);
      } else if (dragDistance > 0 && draggedLotIndex < configuration.unitCount - 1) {
        // Move right
        reorderLots(draggedLotIndex, draggedLotIndex + 1);
        setDraggedLotIndex(draggedLotIndex + 1);
        setDragStartX(e.clientX);
      }
    }
  };
  
  const handleMouseUp = () => {
    // Clean up drag state
    setIsDragging(false);
    setDraggedLotIndex(null);
    
    // Remove event listeners
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="flex-1 grid-canvas relative overflow-auto">
      <div className="p-8">
        {/* Canvas controls */}
        <div className="mb-4 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            1ft × 1ft grid
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-1.5 bg-white border border-gray-300 rounded-md shadow-sm text-gray-700 hover:bg-gray-50">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 3a1 1 0 012 0v5.5a.5.5 0 001 0V4a1 1 0 112 0v4.5a.5.5 0 001 0V6a1 1 0 112 0v5a7 7 0 11-14 0V9a1 1 0 112 0v2.5a.5.5 0 001 0V4a1 1 0 112 0v4.5a.5.5 0 001 0V3z" clipRule="evenodd" />
              </svg>
            </button>
            <button className="p-1.5 bg-white border border-gray-300 rounded-md shadow-sm text-gray-700 hover:bg-gray-50">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        {/* Visualization area */}
        <div 
          ref={canvasRef} 
          className="relative bg-transparent" 
          style={{ height: '500px' }}
          onClick={() => setSelectedLotIndex(null)} // Deselect all units when clicking on the canvas background
        >
          {/* Unit visualization area - Positioned in the middle of the canvas */}
          <div 
            className="absolute" 
            style={{ 
              top: '330px', // Baseline position
              left: '40px',
            }}
          >
            {/* "+" button to add a unit at the start (far left) */}
            <button 
              onClick={insertUnitAtStart}
              className="absolute top-0 left-0 transform -translate-x-full -translate-y-1/2 z-10 bg-white rounded-full shadow-md hover:bg-gray-50"
              style={{ marginLeft: '-12px' }}
              title="Add unit at the beginning"
            >
              <PlusCircle className="h-5 w-5 text-blue-500 hover:text-blue-700" />
            </button>

            {/* Units container with keyboard navigation support */}
            <div className="flex relative">
              {Array.from({ length: configuration.unitCount }).map((_, index) => {
                const unitId = configuration.units[index];
                const unit = unitId !== null ? units.find(u => u.id === unitId) : null;
                
                // Get the vertical offset for this lot (if any)
                const verticalOffset = verticalOffsets[index] || 0;
                const verticalOffsetPixels = verticalOffset * scaleRatio;
                
                // Create the unit element (now called "lot")
                const unitElement = unit ? (
                  // Render actual unit
                  <div 
                    className={`relative flex items-center justify-center cursor-grab transition-all ${selectedLotIndex === index ? 'ring-4 ring-blue-500 ring-opacity-50' : ''}`}
                    style={{
                      width: `${unit.width * scaleRatio}px`,
                      height: `${unit.length * scaleRatio}px`,
                      backgroundColor: getUnitFillColor(unit.color),
                      borderWidth: '2px',
                      borderStyle: 'solid',
                      borderColor: unit.color,
                      position: 'relative',
                      marginTop: `-${unit.length * scaleRatio}px`, // Move up by the unit's height
                      transform: `translateY(${verticalOffsetPixels}px)` // Apply vertical offset
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLotIndex(index);
                    }}
                    onMouseDown={(e) => handleMouseDown(e, index)}
                    title={`Lot ${index + 1}: ${unit.name}, Offset: ${verticalOffset}ft`}
                  >
                    <span 
                      className="text-2xl font-bold" 
                      style={{ color: unit.color }}
                    >
                      {unit.name}
                    </span>
                    
                    {/* Show vertical offset indicator when non-zero */}
                    {verticalOffset !== 0 && (
                      <span 
                        className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-xs font-medium"
                        style={{ 
                          backgroundColor: verticalOffset < 0 ? 'rgba(59, 130, 246, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          borderColor: verticalOffset < 0 ? 'rgba(59, 130, 246, 0.5)' : 'rgba(239, 68, 68, 0.5)',
                          borderWidth: '1px',
                          color: verticalOffset < 0 ? '#3b82f6' : '#ef4444'
                        }}
                      >
                        {verticalOffset > 0 ? `+${verticalOffset}` : verticalOffset}
                      </span>
                    )}
                    
                    {/* Door entity with vertical line and quarter arc */}
                    <DoorSwing 
                      unitWidth={unit.width}
                      scaleRatio={scaleRatio}
                      doorPosition={(configuration.doorPositionOverrides && configuration.doorPositionOverrides[index]) || unit.doorPosition || 'left'}
                    />
                    
                    {/* Position indicator */}
                    <div className="absolute top-2 left-2 bg-white bg-opacity-80 rounded-full px-2 py-1 text-xs">
                      Lot {index + 1}
                    </div>
                    
                    {/* No vertical offset indicator shown on canvas as requested */}
                    
                    {/* Add arrow controls for selected lots */}
                    {selectedLotIndex === index && (
                      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            moveLot('left');
                          }}
                          disabled={index === 0}
                          className={`p-1 rounded-full bg-blue-100 hover:bg-blue-200 ${index === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title="Move left"
                        >
                          <ArrowLeft className="h-4 w-4 text-blue-600" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            moveLot('right');
                          }}
                          disabled={index === configuration.unitCount - 1}
                          className={`p-1 rounded-full bg-blue-100 hover:bg-blue-200 ${index === configuration.unitCount - 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title="Move right"
                        >
                          <ArrowRight className="h-4 w-4 text-blue-600" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  // Render unassigned unit (unassigned lot)
                  <div 
                    className={`relative flex items-center justify-center unassigned-unit cursor-grab transition-all ${selectedLotIndex === index ? 'ring-4 ring-blue-500 ring-opacity-50' : ''}`}
                    style={{
                      width: `${unassignedUnit.width * scaleRatio}px`,
                      height: `${unassignedUnit.length * scaleRatio}px`,
                      position: 'relative',
                      marginTop: `-${unassignedUnit.length * scaleRatio}px`, // Move up by the unassigned unit's height
                      transform: `translateY(${verticalOffsetPixels}px)` // Apply vertical offset
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLotIndex(index);
                    }}
                    onMouseDown={(e) => handleMouseDown(e, index)}
                    title={`Lot ${index + 1}: Unassigned, Offset: ${verticalOffset}ft`}
                  >
                    <span className="text-2xl font-bold text-gray-500">?</span>
                    
                    {/* Show vertical offset indicator when non-zero */}
                    {verticalOffset !== 0 && (
                      <span 
                        className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-xs font-medium"
                        style={{ 
                          backgroundColor: verticalOffset < 0 ? 'rgba(59, 130, 246, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          borderColor: verticalOffset < 0 ? 'rgba(59, 130, 246, 0.5)' : 'rgba(239, 68, 68, 0.5)',
                          borderWidth: '1px',
                          color: verticalOffset < 0 ? '#3b82f6' : '#ef4444'
                        }}
                      >
                        {verticalOffset > 0 ? `+${verticalOffset}` : verticalOffset}
                      </span>
                    )}
                    
                    {/* Door entity for unassigned units */}
                    <DoorSwing 
                      unitWidth={unassignedUnit.width}
                      scaleRatio={scaleRatio}
                      doorPosition={(configuration.doorPositionOverrides && configuration.doorPositionOverrides[index]) || 'left'}
                    />
                    
                    {/* Position indicator */}
                    <div className="absolute top-2 left-2 bg-white bg-opacity-80 rounded-full px-2 py-1 text-xs">
                      Lot {index + 1}
                    </div>
                    
                    {/* No vertical offset indicator shown on canvas as requested */}
                    
                    {/* Add arrow controls for selected lots */}
                    {selectedLotIndex === index && (
                      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            moveLot('left');
                          }}
                          disabled={index === 0}
                          className={`p-1 rounded-full bg-blue-100 hover:bg-blue-200 ${index === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title="Move left"
                        >
                          <ArrowLeft className="h-4 w-4 text-blue-600" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            moveLot('right');
                          }}
                          disabled={index === configuration.unitCount - 1}
                          className={`p-1 rounded-full bg-blue-100 hover:bg-blue-200 ${index === configuration.unitCount - 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title="Move right"
                        >
                          <ArrowRight className="h-4 w-4 text-blue-600" />
                        </button>
                      </div>
                    )}
                  </div>
                );

                return (
                  <div key={`lot-${index}`} className="relative">
                    {unitElement}
                    
                    {/* Create the insert button AFTER each unit (except the last one) */}
                    {index < configuration.unitCount - 1 && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          insertUnitAt(index + 1);
                        }}
                        className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 z-10 bg-white rounded-full shadow-md hover:bg-gray-50"
                        title={`Insert unit between positions ${index + 1} and ${index + 2}`}
                      >
                        <PlusCircle className="h-5 w-5 text-blue-500 hover:text-blue-700" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* "+" button to add a unit at the end (far right) */}
            <button 
              onClick={insertUnitAtEnd}
              className="absolute top-0 right-0 transform translate-x-full -translate-y-1/2 z-10 bg-white rounded-full shadow-md hover:bg-gray-50"
              style={{ marginRight: '-12px' }}
              title="Add unit at the end"
            >
              <PlusCircle className="h-5 w-5 text-blue-500 hover:text-blue-700" />
            </button>
          </div>
          
          {/* Instructions for keyboard navigation */}
          <div className="absolute bottom-2 right-2 bg-white bg-opacity-90 p-2 rounded-md shadow-sm text-sm text-gray-600">
            <p><b>Keyboard Controls:</b></p>
            <p>• <b>←/→</b> arrows: Reposition lot</p>
            <p>• <b>↑/↓</b> arrows: Adjust vertical offset</p>
            <p>• <b>Space</b>: Cycle unit type</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Canvas;
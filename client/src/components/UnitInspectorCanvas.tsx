import React, { useEffect, useRef, useState } from 'react';
import useConfiguratorStore from '@/lib/store';
import { Room } from '@shared/schema';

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

const UnitInspectorCanvas: React.FC = () => {
  const {
    editingUnitInCanvas,
    selectedRoomId,
    isDrawingRoom,
    drawingStart,
    selectRoom,
    startDrawingRoom,
    finishDrawingRoom,
    cancelDrawingRoom,
    deleteRoom,
    moveRoom
  } = useConfiguratorStore();
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [currentMousePos, setCurrentMousePos] = useState<{ x: number; y: number } | null>(null);
  
  // Handle keyboard events for room movement
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedRoomId) return;
      
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          moveRoom(selectedRoomId, 'up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveRoom(selectedRoomId, 'down');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          moveRoom(selectedRoomId, 'left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveRoom(selectedRoomId, 'right');
          break;
        case 'Delete':
        case 'Backspace':
          e.preventDefault();
          deleteRoom(selectedRoomId);
          break;
        case 'Escape':
          e.preventDefault();
          selectRoom(null);
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRoomId, moveRoom, deleteRoom, selectRoom]);
  
  // Handle mouse events for room drawing
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!editingUnitInCanvas) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = Math.floor((e.clientX - rect.left) / scale);
    const y = Math.floor((e.clientY - rect.top) / scale);
    
    // Check if clicking on an existing room
    const clickedRoom = editingUnitInCanvas.rooms.find(room => 
      x >= room.x && x < room.x + room.width &&
      y >= room.y && y < room.y + room.height
    );
    
    if (clickedRoom) {
      selectRoom(clickedRoom.id);
      return;
    }
    
    // Start drawing a new room
    selectRoom(null);
    startDrawingRoom(x, y);
    setIsMouseDown(true);
    setCurrentMousePos({ x, y });
  };
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawingRoom || !isMouseDown) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = Math.floor((e.clientX - rect.left) / scale);
    const y = Math.floor((e.clientY - rect.top) / scale);
    
    setCurrentMousePos({ x, y });
  };
  
  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDrawingRoom || !isMouseDown) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = Math.floor((e.clientX - rect.left) / scale);
    const y = Math.floor((e.clientY - rect.top) / scale);
    
    finishDrawingRoom(x, y);
    setIsMouseDown(false);
    setCurrentMousePos(null);
  };
  
  if (!editingUnitInCanvas) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        No unit selected for editing
      </div>
    );
  }

  const unit = editingUnitInCanvas;
  const scale = 6; // 6 pixels per foot for detailed view
  const unitWidth = unit.width * scale;
  const unitHeight = unit.length * scale;
  
  // Calculate door dimensions and position
  const doorWidth = Math.min(unitWidth * 0.15, 20);
  const doorHeight = 8;
  
  // Calculate drawing preview
  let drawingPreview = null;
  if (isDrawingRoom && drawingStart && currentMousePos) {
    const x = Math.min(drawingStart.x, currentMousePos.x);
    const y = Math.min(drawingStart.y, currentMousePos.y);
    const width = Math.abs(currentMousePos.x - drawingStart.x);
    const height = Math.abs(currentMousePos.y - drawingStart.y);
    
    drawingPreview = { x, y, width, height };
  }
  
  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-800">
          Unit {unit.name} - Layout Inspector
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          {unit.width}ft × {unit.length}ft • Door: {unit.doorPosition}
        </p>
        {selectedRoomId && (
          <p className="text-sm text-blue-600 mt-1">
            Room selected • Use arrow keys to move, Delete to remove
          </p>
        )}
      </div>
      
      <div className="flex-1 p-8 grid-canvas overflow-auto">
        <div className="flex justify-center items-center min-h-full">
          <div className="relative">
            {/* Unit rectangle */}
            <div
              ref={canvasRef}
              className="border-2 relative bg-white shadow-lg cursor-crosshair"
              style={{
                width: `${unitWidth}px`,
                height: `${unitHeight}px`,
                borderColor: unit.color,
                backgroundColor: getUnitFillColor(unit.color, 0.1),
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                if (isDrawingRoom) {
                  cancelDrawingRoom();
                  setIsMouseDown(false);
                  setCurrentMousePos(null);
                }
              }}
            >
              {/* Door indicator */}
              {unit.doorPosition === 'left' && (
                <div
                  className="absolute border-2"
                  style={{
                    left: `-${doorHeight}px`,
                    top: `${(unitHeight - doorWidth) / 2}px`,
                    width: `${doorHeight}px`,
                    height: `${doorWidth}px`,
                    backgroundColor: unit.color,
                    borderColor: unit.color,
                  }}
                />
              )}
              {unit.doorPosition === 'right' && (
                <div
                  className="absolute border-2"
                  style={{
                    right: `-${doorHeight}px`,
                    top: `${(unitHeight - doorWidth) / 2}px`,
                    width: `${doorHeight}px`,
                    height: `${doorWidth}px`,
                    backgroundColor: unit.color,
                    borderColor: unit.color,
                  }}
                />
              )}
              
              {/* Grid overlay */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Vertical grid lines */}
                {Array.from({ length: Math.floor(unit.width) + 1 }, (_, i) => (
                  <div
                    key={`v-${i}`}
                    className="absolute border-l border-gray-300 h-full"
                    style={{ left: `${i * scale}px` }}
                  />
                ))}
                {/* Horizontal grid lines */}
                {Array.from({ length: Math.floor(unit.length) + 1 }, (_, i) => (
                  <div
                    key={`h-${i}`}
                    className="absolute border-t border-gray-300 w-full"
                    style={{ top: `${i * scale}px` }}
                  />
                ))}
              </div>
              
              {/* Existing rooms */}
              {unit.rooms.map((room) => (
                <div
                  key={room.id}
                  className={`absolute border-2 bg-blue-100 bg-opacity-50 cursor-pointer flex items-center justify-center text-xs font-medium ${
                    selectedRoomId === room.id ? 'border-blue-500 bg-blue-200' : 'border-blue-300'
                  }`}
                  style={{
                    left: `${room.x * scale}px`,
                    top: `${room.y * scale}px`,
                    width: `${room.width * scale}px`,
                    height: `${room.height * scale}px`,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectRoom(room.id);
                  }}
                >
                  <span className="text-blue-700">
                    {room.label || `${room.width}×${room.height}`}
                  </span>
                </div>
              ))}
              
              {/* Drawing preview */}
              {drawingPreview && (
                <div
                  className="absolute border-2 border-dashed border-gray-500 bg-gray-200 bg-opacity-30 pointer-events-none"
                  style={{
                    left: `${drawingPreview.x * scale}px`,
                    top: `${drawingPreview.y * scale}px`,
                    width: `${drawingPreview.width * scale}px`,
                    height: `${drawingPreview.height * scale}px`,
                  }}
                />
              )}
            </div>
            
            {/* Dimension labels */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-sm font-medium text-gray-600">
              {unit.width}ft
            </div>
            <div className="absolute -left-8 top-1/2 transform -translate-y-1/2 -rotate-90 text-sm font-medium text-gray-600">
              {unit.length}ft
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-600">
          <strong>Instructions:</strong> Click and drag to draw rectangular rooms. Click rooms to select them. Use arrow keys to move selected rooms. Press Delete to remove selected rooms.
        </p>
      </div>
    </div>
  );
};

export default UnitInspectorCanvas;
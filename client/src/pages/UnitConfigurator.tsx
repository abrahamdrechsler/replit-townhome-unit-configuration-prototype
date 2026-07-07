import React, { useEffect, useRef } from 'react';
import Header from '@/components/Header';
import LeftInspector from '@/components/LeftInspector';
import RightInspector from '@/components/RightInspector';
import Canvas from '@/components/Canvas';
import UnitInspectorCanvas from '@/components/UnitInspectorCanvas';
import ConfirmationModal from '@/components/ConfirmationModal';
import useConfiguratorStore from '@/lib/store';

const UnitConfigurator: React.FC = () => {
  const { 
    fetchUnits, 
    fetchPresets, 
    leftPanelWidth, 
    rightPanelWidth, 
    setLeftPanelWidth, 
    setRightPanelWidth,
    isSplitCanvasMode 
  } = useConfiguratorStore();
  
  const leftResizerRef = useRef<HTMLDivElement>(null);
  const rightResizerRef = useRef<HTMLDivElement>(null);
  
  // Fetch initial data
  useEffect(() => {
    fetchUnits();
    fetchPresets();
  }, []);
  
  // Setup resizers
  useEffect(() => {
    const leftResizer = leftResizerRef.current;
    const rightResizer = rightResizerRef.current;
    
    if (!leftResizer || !rightResizer) return;
    
    let isLeftResizing = false;
    let isRightResizing = false;
    
    const handleMouseDown = (e: MouseEvent, isLeft: boolean) => {
      e.preventDefault();
      if (isLeft) {
        isLeftResizing = true;
      } else {
        isRightResizing = true;
      }
    };
    
    const handleMouseMove = (e: MouseEvent) => {
      if (isLeftResizing) {
        setLeftPanelWidth(Math.max(200, Math.min(400, e.clientX)));
      } else if (isRightResizing) {
        setRightPanelWidth(Math.max(200, Math.min(400, window.innerWidth - e.clientX)));
      }
    };
    
    const handleMouseUp = () => {
      isLeftResizing = false;
      isRightResizing = false;
    };
    
    leftResizer.addEventListener('mousedown', (e) => handleMouseDown(e, true));
    rightResizer.addEventListener('mousedown', (e) => handleMouseDown(e, false));
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      leftResizer.removeEventListener('mousedown', (e) => handleMouseDown(e, true));
      rightResizer.removeEventListener('mousedown', (e) => handleMouseDown(e, false));
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);
  
  return (
    <div className="bg-gray-50 text-gray-800 h-screen flex flex-col">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        {isSplitCanvasMode ? (
          // Split canvas mode: Left side is full building, right side is unit inspector
          <>
            <LeftInspector />
            <div ref={leftResizerRef} className="resizer" />
            
            {/* Left Canvas - Full Building Inspector */}
            <div className="flex-1 flex flex-col">
              <div className="p-2 bg-white border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-700">Full Building Inspector</h3>
              </div>
              <div className="flex-1">
                <Canvas />
              </div>
            </div>
            
            {/* Center divider */}
            <div className="w-px bg-gray-300"></div>
            
            {/* Right Canvas - Unit Inspector */}
            <div className="flex-1 flex flex-col">
              <UnitInspectorCanvas />
            </div>
            
            <div ref={rightResizerRef} className="resizer" />
            <RightInspector />
          </>
        ) : (
          // Normal mode: Left inspector, canvas, right inspector
          <>
            <LeftInspector />
            <div ref={leftResizerRef} className="resizer" />
            <Canvas />
            <div ref={rightResizerRef} className="resizer" />
            <RightInspector />
          </>
        )}
      </div>
      
      {/* Modals */}
      <ConfirmationModal />
      
      {/* CSS for resizers */}
      <style>{`
        .resizer {
          cursor: col-resize;
          width: 4px;
          background-color: #E5E7EB;
          transition: background-color 0.2s;
        }
        
        .resizer:hover {
          background-color: #3B82F6;
        }
        
        .grid-canvas {
          background-size: 20px 20px;
          background-image:
            linear-gradient(to right, #f0f0f0 1px, transparent 1px),
            linear-gradient(to bottom, #f0f0f0 1px, transparent 1px);
        }
        
        .unassigned-unit {
          background-color: rgba(156, 163, 175, 0.3);
          border: 2px dashed #9CA3AF;
        }
      `}</style>
    </div>
  );
};

export default UnitConfigurator;

import React from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { Keyboard } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const editMode = useSceneStore((state) => state.editMode);

  let hintText = '';
  switch (editMode) {
    case 'select':
      hintText = '🖱️ Select elements by clicking them (Shift/Ctrl + Click to select multiple). Drag selections with Gizmos.';
      break;
    case 'vertex':
      hintText = '➕ Click anywhere on the infinite grid plane to place a vertex. Click/select vertices to edit coordinates.';
      break;
    case 'edge':
      hintText = '🔗 Select 2 or more vertices and click "Connect (E)" in the actions panel to draw edges between them.';
      break;
    case 'face':
      hintText = '📐 Select 3 or more vertices and click "Make Face" to create a polygon. Select a face to Extrude it or change its color/material.';
      break;
    default:
      hintText = '💡 Select a tool or edit mode from the left toolbar to begin designing.';
  }

  return (
    <footer className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none flex items-center justify-between">
      {/* Contextual Hints */}
      <div className="glass-panel py-1.5 px-4 rounded-lg text-xs text-slate-300 pointer-events-auto shadow-md max-w-2xl">
        {hintText}
      </div>

      {/* Keyboard Shortcuts Helper */}
      <div className="glass-panel py-1.5 px-3 rounded-lg text-xs text-slate-400 pointer-events-auto shadow-md flex items-center gap-1.5">
        <Keyboard size={12} className="text-purple-400" />
        <span>Shortcuts: <kbd className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-slate-300 font-mono">G</kbd> Move • <kbd className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-slate-300 font-mono">R</kbd> Rotate • <kbd className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-slate-300 font-mono">E</kbd> Connect • <kbd className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-slate-300 font-mono">Del</kbd> Delete</span>
      </div>
    </footer>
  );
};

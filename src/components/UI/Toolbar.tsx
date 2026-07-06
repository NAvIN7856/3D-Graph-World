import React from 'react';
import { useSceneStore } from '../../store/sceneStore';
import {
  MousePointer,
  CircleDot,
  Slash,
  Square,
  Move,
  RotateCw,
  Maximize2,
  Plus,
  Compass,
  ArrowUpRight
} from 'lucide-react';

export const Toolbar: React.FC = () => {
  const editMode = useSceneStore((state) => state.editMode);
  const setEditMode = useSceneStore((state) => state.setEditMode);
  
  const transformTool = useSceneStore((state) => state.transformTool);
  const setTransformTool = useSceneStore((state) => state.setTransformTool);
  
  const selectedVertices = useSceneStore((state) => state.selectedVertices);
  const selectedFaces = useSceneStore((state) => state.selectedFaces);
  
  const addEdge = useSceneStore((state) => state.addEdge);
  const addFace = useSceneStore((state) => state.addFace);
  const extrudeFace = useSceneStore((state) => state.extrudeFace);
  const clearSelection = useSceneStore((state) => state.clearSelection);

  const handleConnect = () => {
    if (selectedVertices.length < 2) return;
    
    // Connect selected vertices in order
    for (let i = 0; i < selectedVertices.length - 1; i++) {
      addEdge(selectedVertices[i], selectedVertices[i + 1]);
    }
    // If we have more than 2, we can optionally close the loop, but let's just do sequential.
    if (selectedVertices.length > 2) {
      addEdge(selectedVertices[selectedVertices.length - 1], selectedVertices[0]);
    }
    clearSelection();
  };

  const handleCreateFace = () => {
    if (selectedVertices.length < 3) return;
    addFace(selectedVertices);
    clearSelection();
  };

  const handleExtrudeFace = () => {
    if (selectedFaces.length === 0) return;
    selectedFaces.forEach(fId => {
      extrudeFace(fId, 1.0); // Extrude by 1.0 unit
    });
  };

  return (
    <div className="absolute left-4 top-24 z-10 flex flex-col gap-4 pointer-events-none">
      {/* Mode Selector */}
      <div className="glass-panel p-2 rounded-xl flex flex-col gap-1.5 pointer-events-auto shadow-xl">
        <div className="text-[10px] text-slate-400 font-bold px-2 py-0.5 uppercase tracking-wider mb-1">
          Edit Mode
        </div>
        
        <button
          onClick={() => setEditMode('select')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            editMode === 'select'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Select Object Mode"
        >
          <MousePointer size={16} />
          <span>Select</span>
        </button>

        <button
          onClick={() => setEditMode('vertex')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            editMode === 'vertex'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Add and Select Vertices"
        >
          <CircleDot size={16} />
          <span>Vertex</span>
        </button>

        <button
          onClick={() => setEditMode('edge')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            editMode === 'edge'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Select and Connect Edges"
        >
          <Slash size={16} className="rotate-45" />
          <span>Edge</span>
        </button>

        <button
          onClick={() => setEditMode('face')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            editMode === 'face'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Select and Create Faces"
        >
          <Square size={16} />
          <span>Face</span>
        </button>
      </div>

      {/* Transform Tools */}
      <div className="glass-panel p-2 rounded-xl flex flex-col gap-1.5 pointer-events-auto shadow-xl">
        <div className="text-[10px] text-slate-400 font-bold px-2 py-0.5 uppercase tracking-wider mb-1">
          Gizmo Tool
        </div>

        <button
          onClick={() => setTransformTool('select')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            transformTool === 'select'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Disable Gizmo"
        >
          <MousePointer size={16} />
          <span>None</span>
        </button>

        <button
          onClick={() => setTransformTool('translate')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            transformTool === 'translate'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Translate (Move) Selection"
        >
          <Move size={16} />
          <span>Move</span>
        </button>

        <button
          onClick={() => setTransformTool('rotate')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            transformTool === 'rotate'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Rotate Selection"
        >
          <RotateCw size={16} />
          <span>Rotate</span>
        </button>

        <button
          onClick={() => setTransformTool('scale')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
            transformTool === 'scale'
              ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
          }`}
          title="Scale Selection"
        >
          <Maximize2 size={16} />
          <span>Scale</span>
        </button>
      </div>

      {/* Quick Modeling Actions */}
      <div className="glass-panel p-2 rounded-xl flex flex-col gap-1.5 pointer-events-auto shadow-xl">
        <div className="text-[10px] text-slate-400 font-bold px-2 py-0.5 uppercase tracking-wider mb-1">
          Actions
        </div>

        <button
          onClick={handleConnect}
          disabled={selectedVertices.length < 2}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm bg-slate-800/40 text-slate-300 hover:text-white hover:bg-purple-600/70 border border-slate-700/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Connect Selected Vertices with Edges"
        >
          <Compass size={16} />
          <span>Connect (E)</span>
        </button>

        <button
          onClick={handleCreateFace}
          disabled={selectedVertices.length < 3}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm bg-slate-800/40 text-slate-300 hover:text-white hover:bg-purple-600/70 border border-slate-700/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Create Face from Selected Vertices"
        >
          <Plus size={16} />
          <span>Make Face</span>
        </button>

        <button
          onClick={handleExtrudeFace}
          disabled={selectedFaces.length === 0}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm bg-slate-800/40 text-slate-300 hover:text-white hover:bg-purple-600/70 border border-slate-700/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Extrude Selected Face"
        >
          <ArrowUpRight size={16} />
          <span>Extrude (Alt+E)</span>
        </button>
      </div>
    </div>
  );
};

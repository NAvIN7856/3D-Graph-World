import React, { useRef } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { Undo2, Redo2, Save, Upload, Trash2, Download, Magnet } from 'lucide-react';

export const Header: React.FC = () => {
  const past = useSceneStore((state) => state.past);
  const future = useSceneStore((state) => state.future);
  const undo = useSceneStore((state) => state.undo);
  const redo = useSceneStore((state) => state.redo);
  
  const snappingEnabled = useSceneStore((state) => state.snappingEnabled);
  const setSnappingEnabled = useSceneStore((state) => state.setSnappingEnabled);
  const snapGridSize = useSceneStore((state) => state.snapGridSize);
  const setSnapGridSize = useSceneStore((state) => state.setSnapGridSize);
  
  const saveProject = useSceneStore((state) => state.saveProject);
  const loadProject = useSceneStore((state) => state.loadProject);
  const clearScene = useSceneStore((state) => state.clearScene);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    const dataStr = saveProject();
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'graph_world_project.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleLoadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        const success = loadProject(result);
        if (success) {
          alert('Project loaded successfully!');
        } else {
          alert('Failed to load project. Invalid JSON format.');
        }
      }
    };
    reader.readAsText(file);
    // Reset file input value
    e.target.value = '';
  };

  const handleExportOBJ = () => {
    const vertices = useSceneStore.getState().vertices;
    const faces = useSceneStore.getState().faces;
    const edges = useSceneStore.getState().edges;

    let objText = "# 3D Graph World OBJ Export\n";
    vertices.forEach((v) => {
      objText += `v ${v.x} ${v.y} ${v.z}\n`;
    });

    faces.forEach((f) => {
      const indices = f.vertices
        .map((vId) => vertices.findIndex((v) => v.id === vId))
        .filter((idx) => idx !== -1)
        .map((idx) => idx + 1);

      if (indices.length >= 3) {
        objText += `f ${indices.join(' ')}\n`;
      }
    });

    // If no faces but edges exist, we can export edges as lines in OBJ
    if (faces.length === 0 && edges.length > 0) {
      edges.forEach((e) => {
        const startIdx = vertices.findIndex((v) => v.id === e.startVertex) + 1;
        const endIdx = vertices.findIndex((v) => v.id === e.endVertex) + 1;
        if (startIdx > 0 && endIdx > 0) {
          objText += `l ${startIdx} ${endIdx}\n`;
        }
      });
    }

    const dataUri = 'data:text/plain;charset=utf-8,' + encodeURIComponent(objText);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', 'graph_model.obj');
    linkElement.click();
  };

  return (
    <header className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
      {/* Title */}
      <div className="glass-panel py-2 px-4 rounded-lg flex items-center gap-3 pointer-events-auto shadow-xl">
        <span className="font-extrabold tracking-wider bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent text-lg">
          3D GRAPH WORLD
        </span>
        <span className="text-[10px] bg-purple-500/20 text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-500/30">
          v1.0
        </span>
      </div>

      {/* History and Actions Toolbar */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Undo/Redo */}
        <div className="glass-panel py-1 px-2 rounded-lg flex items-center gap-1">
          <button
            onClick={undo}
            disabled={past.length === 0}
            className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Undo"
          >
            <Undo2 size={16} />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Redo"
          >
            <Redo2 size={16} />
          </button>
        </div>

        {/* Snapping */}
        <div className="glass-panel py-1 px-3 rounded-lg flex items-center gap-3 text-sm">
          <button
            onClick={() => setSnappingEnabled(!snappingEnabled)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded transition-colors ${
              snappingEnabled
                ? 'bg-purple-600 text-white font-medium border border-purple-400/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
            }`}
            title="Toggle Grid Snapping"
          >
            <Magnet size={14} />
            <span>Snap</span>
          </button>
          <div className="flex items-center gap-1">
            <span className="text-xs text-slate-400">Size:</span>
            <select
              value={snapGridSize}
              onChange={(e) => setSnapGridSize(parseFloat(e.target.value))}
              className="bg-slate-900 border border-slate-700/60 rounded px-1.5 py-0.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
            >
              <option value="0.1">0.1</option>
              <option value="0.25">0.25</option>
              <option value="0.5">0.5</option>
              <option value="1.0">1.0</option>
              <option value="2.0">2.0</option>
            </select>
          </div>
        </div>

        {/* File and Project Controls */}
        <div className="glass-panel py-1 px-2 rounded-lg flex items-center gap-1">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={handleLoadClick}
            className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors"
            title="Load JSON Project"
          >
            <Upload size={16} />
          </button>
          <button
            onClick={handleSave}
            className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors"
            title="Save JSON Project"
          >
            <Save size={16} />
          </button>
          <div className="w-[1px] h-5 bg-slate-700/60 mx-1" />
          <button
            onClick={handleExportOBJ}
            className="p-1.5 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800/60 transition-colors flex items-center gap-1 text-xs px-2 font-medium"
            title="Export to OBJ Model File"
          >
            <Download size={14} />
            <span>Export OBJ</span>
          </button>
          <div className="w-[1px] h-5 bg-slate-700/60 mx-1" />
          <button
            onClick={() => {
              if (confirm('Are you sure you want to clear the entire workspace?')) {
                clearScene();
              }
            }}
            className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800/60 transition-colors"
            title="Clear Workspace"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

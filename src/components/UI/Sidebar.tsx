import React from 'react';
import { useSceneStore } from '../../store/sceneStore';
import type { Vertex, Face } from '../../store/sceneStore';
import { Trash2, Box, Hash } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const vertices = useSceneStore((state) => state.vertices);
  const edges = useSceneStore((state) => state.edges);
  const faces = useSceneStore((state) => state.faces);
  
  const selectedVertices = useSceneStore((state) => state.selectedVertices);
  const selectedEdges = useSceneStore((state) => state.selectedEdges);
  const selectedFaces = useSceneStore((state) => state.selectedFaces);
  
  const toggleSelectVertex = useSceneStore((state) => state.toggleSelectVertex);
  const toggleSelectEdge = useSceneStore((state) => state.toggleSelectEdge);
  const toggleSelectFace = useSceneStore((state) => state.toggleSelectFace);
  const deleteSelection = useSceneStore((state) => state.deleteSelection);
  const updateVertexPositions = useSceneStore((state) => state.updateVertexPositions);
  const updateFaceProperties = useSceneStore((state) => state.updateFaceProperties);

  // Inspector targets
  const selectedVertex = selectedVertices.length === 1 ? vertices.find(v => v.id === selectedVertices[0]) : null;
  const selectedEdge = selectedEdges.length === 1 ? edges.find(e => e.id === selectedEdges[0]) : null;
  const selectedFace = selectedFaces.length === 1 ? faces.find(f => f.id === selectedFaces[0]) : null;

  const handleCoordinateChange = (axis: 'x' | 'y' | 'z', value: string, vertex: Vertex) => {
    const floatVal = parseFloat(value);
    if (isNaN(floatVal)) return;
    
    updateVertexPositions([{
      ...vertex,
      [axis]: floatVal
    }]);
  };

  return (
    <aside className="absolute right-4 top-24 bottom-14 w-80 z-10 flex flex-col gap-4 pointer-events-none">
      {/* Scene Outliner / Hierarchy */}
      <div className="glass-panel flex-1 flex flex-col min-h-0 pointer-events-auto shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-700/50 pb-2 mb-3">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Box size={14} className="text-purple-400" />
            Outliner
          </h2>
          {(selectedVertices.length > 0 || selectedEdges.length > 0 || selectedFaces.length > 0) && (
            <button
              onClick={deleteSelection}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1 rounded transition-colors"
              title="Delete Selection"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          {/* Faces Section */}
          {faces.length > 0 && (
            <div>
              <div className="text-slate-400 font-semibold mb-1 px-1">Faces ({faces.length})</div>
              <div className="space-y-0.5">
                {faces.map(f => {
                  const isSelected = selectedFaces.includes(f.id);
                  return (
                    <div
                      key={f.id}
                      onClick={() => toggleSelectFace(f.id, false)}
                      className={`px-2 py-1 rounded cursor-pointer transition-colors flex items-center justify-between ${
                        isSelected 
                          ? 'bg-purple-600/40 text-purple-200 border-l-2 border-purple-500' 
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <span>Face {f.id} ({f.vertices.length} vertices)</span>
                      <div className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: f.color }} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Edges Section */}
          {edges.length > 0 && (
            <div>
              <div className="text-slate-400 font-semibold mb-1 px-1">Edges ({edges.length})</div>
              <div className="space-y-0.5">
                {edges.map(e => {
                  const isSelected = selectedEdges.includes(e.id);
                  return (
                    <div
                      key={e.id}
                      onClick={() => toggleSelectEdge(e.id, false)}
                      className={`px-2 py-1 rounded cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-purple-600/40 text-purple-200 border-l-2 border-purple-500' 
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      Edge {e.id} ({e.startVertex.substring(0, 3)} ➔ {e.endVertex.substring(0, 3)})
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Vertices Section */}
          {vertices.length > 0 && (
            <div>
              <div className="text-slate-400 font-semibold mb-1 px-1">Vertices ({vertices.length})</div>
              <div className="space-y-0.5">
                {vertices.map(v => {
                  const isSelected = selectedVertices.includes(v.id);
                  return (
                    <div
                      key={v.id}
                      onClick={() => toggleSelectVertex(v.id, false)}
                      className={`px-2 py-1 rounded cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-purple-600/40 text-purple-200 border-l-2 border-purple-500' 
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      Vertex {v.id} ({v.x.toFixed(1)}, {v.y.toFixed(1)}, {v.z.toFixed(1)})
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {vertices.length === 0 && edges.length === 0 && faces.length === 0 && (
            <div className="text-slate-500 text-center py-8">
              No elements in scene.<br/>
              Switch to Vertex Mode to start placing points!
            </div>
          )}
        </div>
      </div>

      {/* Inspector Panel */}
      <div className="glass-panel min-h-[220px] pointer-events-auto shadow-xl flex flex-col">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-slate-700/50 pb-2 mb-3 flex items-center gap-1.5">
          <Hash size={14} className="text-emerald-400" />
          Inspector
        </h2>

        <div className="flex-1 text-xs text-slate-300">
          {/* Vertex Inspector */}
          {selectedVertex && (
            <div className="space-y-3">
              <div>
                <span className="text-slate-400 font-semibold block mb-1">Vertex Properties</span>
                <span className="font-mono text-slate-500 bg-slate-900/50 px-1 py-0.5 rounded">ID: {selectedVertex.id}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5 font-semibold">X Coordinate</label>
                  <input
                    type="number"
                    step="0.1"
                    value={selectedVertex.x}
                    onChange={(e) => handleCoordinateChange('x', e.target.value, selectedVertex)}
                    className="w-full glass-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5 font-semibold">Y Coordinate</label>
                  <input
                    type="number"
                    step="0.1"
                    value={selectedVertex.y}
                    onChange={(e) => handleCoordinateChange('y', e.target.value, selectedVertex)}
                    className="w-full glass-input"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5 font-semibold">Z Coordinate</label>
                  <input
                    type="number"
                    step="0.1"
                    value={selectedVertex.z}
                    onChange={(e) => handleCoordinateChange('z', e.target.value, selectedVertex)}
                    className="w-full glass-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Edge Inspector */}
          {selectedEdge && (
            <div className="space-y-2">
              <span className="text-slate-400 font-semibold block mb-1">Edge Properties</span>
              <div>ID: <span className="font-mono text-slate-400">{selectedEdge.id}</span></div>
              <div>Start Vertex: <span className="font-mono text-purple-400">{selectedEdge.startVertex}</span></div>
              <div>End Vertex: <span className="font-mono text-purple-400">{selectedEdge.endVertex}</span></div>
            </div>
          )}

          {/* Face Inspector */}
          {selectedFace && (
            <div className="space-y-3">
              <div>
                <span className="text-slate-400 font-semibold block mb-1">Face Properties</span>
                <span className="font-mono text-slate-500 bg-slate-900/50 px-1 py-0.5 rounded">ID: {selectedFace.id}</span>
              </div>
              
              {/* Color picker */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold">Color:</span>
                <input
                  type="color"
                  value={selectedFace.color || '#A855F7'}
                  onChange={(e) => updateFaceProperties(selectedFace.id, { color: e.target.value })}
                  className="bg-transparent border border-slate-700 rounded w-8 h-6 cursor-pointer"
                />
                <span className="font-mono text-xs">{selectedFace.color}</span>
              </div>

              {/* Material Selector */}
              <div className="flex flex-col gap-1">
                <span className="text-xs text-slate-400 font-semibold">Material Style:</span>
                <select
                  value={selectedFace.material || 'solid'}
                  onChange={(e) => updateFaceProperties(selectedFace.id, { material: e.target.value as Face['material'] })}
                  className="bg-slate-900 border border-slate-700/60 rounded px-2 py-1 w-full text-slate-300 focus:outline-none focus:border-purple-500"
                >
                  <option value="solid">Solid (Standard)</option>
                  <option value="wireframe">Wireframe</option>
                  <option value="glass">Glass (Translucent)</option>
                  <option value="metal">Metal (Shiny)</option>
                  <option value="plastic">Plastic</option>
                  <option value="matte">Matte</option>
                </select>
              </div>
            </div>
          )}

          {!selectedVertex && !selectedEdge && !selectedFace && (
            <div className="text-slate-500 text-center py-10">
              Select a single element to inspect/modify its properties.
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

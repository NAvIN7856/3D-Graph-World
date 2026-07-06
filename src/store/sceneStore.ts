import { create } from 'zustand';

export interface Vertex {
  id: string;
  x: number;
  y: number;
  z: number;
}

export interface Edge {
  id: string;
  startVertex: string; // vertex ID
  endVertex: string;   // vertex ID
}

export interface Face {
  id: string;
  vertices: string[];  // list of vertex IDs in order
  color?: string;
  material?: 'wireframe' | 'solid' | 'glass' | 'metal' | 'plastic' | 'matte';
}

export type EditMode = 'select' | 'vertex' | 'edge' | 'face' | 'object';
export type TransformTool = 'select' | 'translate' | 'rotate' | 'scale';

interface SceneState {
  vertices: Vertex[];
  edges: Edge[];
  faces: Face[];
  
  selectedVertices: string[];
  selectedEdges: string[];
  selectedFaces: string[];

  editMode: EditMode;
  transformTool: TransformTool;
  
  snappingEnabled: boolean;
  snapGridSize: number;
  
  // History
  past: Array<{ vertices: Vertex[]; edges: Edge[]; faces: Face[] }>;
  future: Array<{ vertices: Vertex[]; edges: Edge[]; faces: Face[] }>;
}

interface SceneActions {
  addVertex: (x: number, y: number, z: number) => string;
  deleteSelection: () => void;
  updateVertexPositions: (updates: { id: string; x: number; y: number; z: number }[]) => void;
  addEdge: (v1: string, v2: string) => string | null;
  addFace: (vIds: string[]) => string | null;
  extrudeFace: (faceId: string, distance: number) => void;
  
  toggleSelectVertex: (id: string, isMultiSelect?: boolean) => void;
  toggleSelectEdge: (id: string, isMultiSelect?: boolean) => void;
  toggleSelectFace: (id: string, isMultiSelect?: boolean) => void;
  clearSelection: () => void;
  
  setEditMode: (mode: EditMode) => void;
  setTransformTool: (tool: TransformTool) => void;
  setSnappingEnabled: (enabled: boolean) => void;
  setSnapGridSize: (size: number) => void;
  
  updateFaceProperties: (id: string, properties: { color?: string; material?: Face['material'] }) => void;

  undo: () => void;
  redo: () => void;
  
  saveProject: () => string;
  loadProject: (jsonStr: string) => boolean;
  clearScene: () => void;
  
  pushHistory: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useSceneStore = create<SceneState & SceneActions>((set, get) => ({
  vertices: [],
  edges: [],
  faces: [],
  
  selectedVertices: [],
  selectedEdges: [],
  selectedFaces: [],

  editMode: 'select',
  transformTool: 'select',
  
  snappingEnabled: true,
  snapGridSize: 0.5,
  
  past: [],
  future: [],

  pushHistory: () => {
    const { vertices, edges, faces, past } = get();
    // Deep clone state for history
    const stateClone = {
      vertices: JSON.parse(JSON.stringify(vertices)),
      edges: JSON.parse(JSON.stringify(edges)),
      faces: JSON.parse(JSON.stringify(faces)),
    };
    set({
      past: [...past, stateClone],
      future: [],
    });
  },

  addVertex: (x, y, z) => {
    get().pushHistory();
    const id = generateId();
    const newVertex: Vertex = { id, x, y, z };
    set((state) => ({
      vertices: [...state.vertices, newVertex],
    }));
    return id;
  },

  deleteSelection: () => {
    get().pushHistory();
    const { selectedVertices, selectedEdges, selectedFaces } = get();
    
    set((state) => {
      // Find vertices to remove
      const verticesToRemove = new Set(selectedVertices);
      
      // If a face is selected, we delete it, but not necessarily its vertices unless requested.
      // However, if vertices are deleted, any edges or faces using them MUST be deleted.
      const edgesToRemove = new Set(selectedEdges);
      const facesToRemove = new Set(selectedFaces);

      // Find any edges connected to deleted vertices
      state.edges.forEach(edge => {
        if (verticesToRemove.has(edge.startVertex) || verticesToRemove.has(edge.endVertex)) {
          edgesToRemove.add(edge.id);
        }
      });

      // Find any faces connected to deleted vertices
      state.faces.forEach(face => {
        const hasDeletedVertex = face.vertices.some(vId => verticesToRemove.has(vId));
        if (hasDeletedVertex) {
          facesToRemove.add(face.id);
        }
      });

      return {
        vertices: state.vertices.filter(v => !verticesToRemove.has(v.id)),
        edges: state.edges.filter(e => !edgesToRemove.has(e.id)),
        faces: state.faces.filter(f => !facesToRemove.has(f.id)),
        selectedVertices: [],
        selectedEdges: [],
        selectedFaces: [],
      };
    });
  },

  updateVertexPositions: (updates) => {
    // We do NOT call pushHistory inside updateVertexPositions directly if it's called during dragging (to avoid infinite history builds).
    // Instead, the controller should pushHistory on DragStart or DragEnd.
    set((state) => {
      const updateMap = new Map(updates.map(u => [u.id, u]));
      return {
        vertices: state.vertices.map(v => {
          const update = updateMap.get(v.id);
          if (update) {
            return { ...v, x: update.x, y: update.y, z: update.z };
          }
          return v;
        }),
      };
    });
  },

  addEdge: (v1, v2) => {
    if (v1 === v2) return null;
    const { edges } = get();
    
    // Check if edge already exists
    const exists = edges.find(e => 
      (e.startVertex === v1 && e.endVertex === v2) || 
      (e.startVertex === v2 && e.endVertex === v1)
    );
    if (exists) return exists.id;

    get().pushHistory();
    const id = generateId();
    const newEdge: Edge = { id, startVertex: v1, endVertex: v2 };
    set((state) => ({
      edges: [...state.edges, newEdge],
    }));
    return id;
  },

  addFace: (vIds) => {
    if (vIds.length < 3) return null;
    get().pushHistory();
    const id = generateId();
    const newFace: Face = {
      id,
      vertices: [...vIds],
      color: '#A855F7', // Default purple
      material: 'solid',
    };

    // Auto-create missing boundary edges for the face
    const currentEdges = get().edges;
    const newEdges = [...currentEdges];
    
    for (let i = 0; i < vIds.length; i++) {
      const v1 = vIds[i];
      const v2 = vIds[(i + 1) % vIds.length];
      
      const edgeExists = newEdges.some(e => 
        (e.startVertex === v1 && e.endVertex === v2) ||
        (e.startVertex === v2 && e.endVertex === v1)
      );
      
      if (!edgeExists) {
        newEdges.push({
          id: generateId(),
          startVertex: v1,
          endVertex: v2
        });
      }
    }

    set((state) => ({
      faces: [...state.faces, newFace],
      edges: newEdges,
    }));
    return id;
  },

  extrudeFace: (faceId, distance) => {
    const { faces, vertices } = get();
    const face = faces.find(f => f.id === faceId);
    if (!face) return;

    get().pushHistory();

    // 1. Calculate normal of the face
    // Let's take the first 3 vertices of the face
    const v0 = vertices.find(v => v.id === face.vertices[0]);
    const v1 = vertices.find(v => v.id === face.vertices[1]);
    const v2 = vertices.find(v => v.id === face.vertices[2]);
    if (!v0 || !v1 || !v2) return;

    // Vector v1 - v0
    const ux = v1.x - v0.x;
    const uy = v1.y - v0.y;
    const uz = v1.z - v0.z;

    // Vector v2 - v0
    const vx = v2.x - v0.x;
    const vy = v2.y - v0.y;
    const vz = v2.z - v0.z;

    // Cross product (Normal vector)
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;

    // Normalize normal
    const len = Math.sqrt(nx*nx + ny*ny + nz*nz);
    if (len > 0) {
      nx /= len;
      ny /= len;
      nz /= len;
    } else {
      // Default to upward direction if normal computation fails
      ny = 1;
    }

    // 2. Create new vertices extruded along normal
    const newVertexIds: string[] = [];
    const createdVertices: Vertex[] = [];
    const newEdges: Edge[] = [];
    const newFaces: Face[] = [];

    face.vertices.forEach(vId => {
      const origV = vertices.find(v => v.id === vId);
      if (origV) {
        const newId = generateId();
        newVertexIds.push(newId);
        createdVertices.push({
          id: newId,
          x: origV.x + nx * distance,
          y: origV.y + ny * distance,
          z: origV.z + nz * distance,
        });
      }
    });

    // 3. Connect new vertices as edges
    for (let i = 0; i < newVertexIds.length; i++) {
      const nextIdx = (i + 1) % newVertexIds.length;
      newEdges.push({
        id: generateId(),
        startVertex: newVertexIds[i],
        endVertex: newVertexIds[nextIdx]
      });
    }

    // 4. Connect original vertices to corresponding new vertices
    for (let i = 0; i < face.vertices.length; i++) {
      newEdges.push({
        id: generateId(),
        startVertex: face.vertices[i],
        endVertex: newVertexIds[i]
      });
    }

    // 5. Create new side faces
    for (let i = 0; i < face.vertices.length; i++) {
      const nextIdx = (i + 1) % face.vertices.length;
      // Quads connecting original edge to new edge:
      // Vertices: original_i, original_next, new_next, new_i
      newFaces.push({
        id: generateId(),
        vertices: [
          face.vertices[i],
          face.vertices[nextIdx],
          newVertexIds[nextIdx],
          newVertexIds[i]
        ],
        color: face.color,
        material: face.material
      });
    }

    // 6. Create top face (using new vertices)
    newFaces.push({
      id: generateId(),
      vertices: newVertexIds,
      color: face.color,
      material: face.material
    });

    set((state) => ({
      vertices: [...state.vertices, ...createdVertices],
      edges: [...state.edges, ...newEdges],
      faces: [...state.faces, ...newFaces],
      // Select the new top face
      selectedFaces: [newFaces[newFaces.length - 1].id],
      selectedVertices: [],
      selectedEdges: []
    }));
  },

  toggleSelectVertex: (id, isMultiSelect) => {
    set((state) => {
      const isSelected = state.selectedVertices.includes(id);
      let newSelected: string[];
      if (isMultiSelect) {
        newSelected = isSelected 
          ? state.selectedVertices.filter(v => v !== id)
          : [...state.selectedVertices, id];
      } else {
        newSelected = isSelected ? [] : [id];
      }
      return {
        selectedVertices: newSelected,
        // Clear other selection types unless multi-select is mixed
        selectedEdges: isMultiSelect ? state.selectedEdges : [],
        selectedFaces: isMultiSelect ? state.selectedFaces : [],
      };
    });
  },

  toggleSelectEdge: (id, isMultiSelect) => {
    set((state) => {
      const isSelected = state.selectedEdges.includes(id);
      let newSelected: string[];
      if (isMultiSelect) {
        newSelected = isSelected 
          ? state.selectedEdges.filter(e => e !== id)
          : [...state.selectedEdges, id];
      } else {
        newSelected = isSelected ? [] : [id];
      }
      return {
        selectedEdges: newSelected,
        selectedVertices: isMultiSelect ? state.selectedVertices : [],
        selectedFaces: isMultiSelect ? state.selectedFaces : [],
      };
    });
  },

  toggleSelectFace: (id, isMultiSelect) => {
    set((state) => {
      const isSelected = state.selectedFaces.includes(id);
      let newSelected: string[];
      if (isMultiSelect) {
        newSelected = isSelected 
          ? state.selectedFaces.filter(f => f !== id)
          : [...state.selectedFaces, id];
      } else {
        newSelected = isSelected ? [] : [id];
      }
      return {
        selectedFaces: newSelected,
        selectedVertices: isMultiSelect ? state.selectedVertices : [],
        selectedEdges: isMultiSelect ? state.selectedEdges : [],
      };
    });
  },

  clearSelection: () => {
    set({
      selectedVertices: [],
      selectedEdges: [],
      selectedFaces: [],
    });
  },

  setEditMode: (mode) => {
    set({ editMode: mode });
    // Adjust transform tool depending on mode if needed
    if (mode === 'vertex' || mode === 'edge' || mode === 'face') {
      // Keep select tool or reset to translate
    }
  },

  setTransformTool: (tool) => {
    set({ transformTool: tool });
  },

  setSnappingEnabled: (enabled) => {
    set({ snappingEnabled: enabled });
  },

  setSnapGridSize: (size) => {
    set({ snapGridSize: size });
  },

  updateFaceProperties: (id, properties) => {
    get().pushHistory();
    set((state) => ({
      faces: state.faces.map(f => f.id === id ? { ...f, ...properties } : f)
    }));
  },

  undo: () => {
    const { past, vertices, edges, faces, future } = get();
    if (past.length === 0) return;
    
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    
    set({
      vertices: previous.vertices,
      edges: previous.edges,
      faces: previous.faces,
      past: newPast,
      future: [{ vertices, edges, faces }, ...future],
      selectedVertices: [],
      selectedEdges: [],
      selectedFaces: [],
    });
  },

  redo: () => {
    const { past, vertices, edges, faces, future } = get();
    if (future.length === 0) return;
    
    const next = future[0];
    const newFuture = future.slice(1);
    
    set({
      vertices: next.vertices,
      edges: next.edges,
      faces: next.faces,
      past: [...past, { vertices, edges, faces }],
      future: newFuture,
      selectedVertices: [],
      selectedEdges: [],
      selectedFaces: [],
    });
  },

  saveProject: () => {
    const { vertices, edges, faces } = get();
    return JSON.stringify({ vertices, edges, faces }, null, 2);
  },

  loadProject: (jsonStr) => {
    try {
      const data = JSON.parse(jsonStr);
      if (data && Array.isArray(data.vertices) && Array.isArray(data.edges) && Array.isArray(data.faces)) {
        get().pushHistory();
        set({
          vertices: data.vertices,
          edges: data.edges,
          faces: data.faces,
          selectedVertices: [],
          selectedEdges: [],
          selectedFaces: [],
        });
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  },

  clearScene: () => {
    get().pushHistory();
    set({
      vertices: [],
      edges: [],
      faces: [],
      selectedVertices: [],
      selectedEdges: [],
      selectedFaces: [],
    });
  }
}));

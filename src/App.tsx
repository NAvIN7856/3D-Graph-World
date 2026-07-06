import { useEffect } from 'react';
import { Viewport } from './components/Scene/Viewport';
import { Header } from './components/UI/Header';
import { Toolbar } from './components/UI/Toolbar';
import { Sidebar } from './components/UI/Sidebar';
import { StatusBar } from './components/UI/StatusBar';
import { useSceneStore } from './store/sceneStore';

function App() {
  const setTransformTool = useSceneStore((state) => state.setTransformTool);
  const deleteSelection = useSceneStore((state) => state.deleteSelection);
  const undo = useSceneStore((state) => state.undo);
  const redo = useSceneStore((state) => state.redo);
  
  const editMode = useSceneStore((state) => state.editMode);
  const selectedVertices = useSceneStore((state) => state.selectedVertices);
  const selectedFaces = useSceneStore((state) => state.selectedFaces);
  
  const addEdge = useSceneStore((state) => state.addEdge);
  const extrudeFace = useSceneStore((state) => state.extrudeFace);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events when typing inside inputs
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'SELECT') {
        return;
      }

      // Check for Ctrl/Cmd shortcuts
      const isCmdOrCtrl = e.ctrlKey || e.metaKey;

      if (isCmdOrCtrl) {
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        } else if (e.key.toLowerCase() === 'y') {
          e.preventDefault();
          redo();
        }
        return;
      }

      // Regular shortcuts
      switch (e.key.toLowerCase()) {
        case 'g': // Move
          setTransformTool('translate');
          break;
        case 'r': // Rotate
          setTransformTool('rotate');
          break;
        case 's': // Scale
          setTransformTool('scale');
          break;
        case 'e': // Connect / Extrude
          if (editMode === 'face' && selectedFaces.length > 0) {
            selectedFaces.forEach(fId => extrudeFace(fId, 1.0));
          } else if (selectedVertices.length >= 2) {
            // Connect vertices
            for (let i = 0; i < selectedVertices.length - 1; i++) {
              addEdge(selectedVertices[i], selectedVertices[i + 1]);
            }
            if (selectedVertices.length > 2) {
              addEdge(selectedVertices[selectedVertices.length - 1], selectedVertices[0]);
            }
          }
          break;
        case 'delete':
        case 'backspace':
          deleteSelection();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedVertices, selectedFaces, editMode, setTransformTool, deleteSelection, undo, redo, addEdge, extrudeFace]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#030712] text-slate-200">
      {/* 3D Viewport in background */}
      <Viewport />

      {/* Floating UI Elements */}
      <Header />
      <Toolbar />
      <Sidebar />
      <StatusBar />
    </div>
  );
}

export default App;

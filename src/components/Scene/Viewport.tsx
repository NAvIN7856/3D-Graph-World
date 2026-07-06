import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useSceneStore } from '../../store/sceneStore';
import { InfiniteGrid } from './InfiniteGrid';
import { Vertices } from './Vertices';
import { Edges } from './Edges';
import { Faces } from './Faces';
import { CustomTransform } from '../Gizmos/CustomTransform';
import { Labels } from './Labels';
import { snapVectorToGrid } from '../../math/snapping';

export const Viewport: React.FC = () => {
  const orbitRef = useRef<any>(null);
  
  const editMode = useSceneStore((state) => state.editMode);
  const snapGridSize = useSceneStore((state) => state.snapGridSize);
  const snappingEnabled = useSceneStore((state) => state.snappingEnabled);
  const addVertex = useSceneStore((state) => state.addVertex);
  const clearSelection = useSceneStore((state) => state.clearSelection);

  const handlePlaneClick = (e: any) => {
    if (editMode === 'vertex') {
      e.stopPropagation();
      let clickPoint = e.point.clone();
      
      if (snappingEnabled) {
        clickPoint = snapVectorToGrid(clickPoint, snapGridSize);
      }
      
      addVertex(clickPoint.x, clickPoint.y, clickPoint.z);
    } else {
      // In other modes, clicking empty space clears selection
      clearSelection();
    }
  };

  return (
    <div className="w-full h-full relative bg-[#090D16]">
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [5, 5, 8], fov: 50 }}
        gl={{ antialias: true }}
        shadows
      >
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.0}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        {/* Custom Infinite Grid */}
        <InfiniteGrid gridSize={snapGridSize} />

        {/* Interactive Components */}
        <Faces />
        <Edges />
        <Vertices />
        <Labels />

        {/* Gizmo Controls */}
        <CustomTransform orbitRef={orbitRef} />

        {/* Raycast plane for placing vertices */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.005, 0]}
          onClick={handlePlaneClick}
        >
          <planeGeometry args={[200, 200]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <OrbitControls ref={orbitRef} makeDefault />
      </Canvas>
    </div>
  );
};

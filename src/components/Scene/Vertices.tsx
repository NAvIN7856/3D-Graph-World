import React, { useState } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import type { Vertex } from '../../store/sceneStore';

export const Vertices: React.FC = () => {
  const vertices = useSceneStore((state) => state.vertices);
  const selectedVertices = useSceneStore((state) => state.selectedVertices);
  const toggleSelectVertex = useSceneStore((state) => state.toggleSelectVertex);
  const editMode = useSceneStore((state) => state.editMode);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handlePointerDown = (e: any, v: Vertex) => {
    e.stopPropagation();
    // Allow vertex selection in vertex, edge, face, and select modes
    if (editMode === 'vertex' || editMode === 'select' || editMode === 'edge' || editMode === 'face') {
      const isShift = e.shiftKey || e.ctrlKey;
      toggleSelectVertex(v.id, isShift);
    }
  };

  return (
    <group>
      {vertices.map((v) => {
        const isSelected = selectedVertices.includes(v.id);
        const isHovered = hoveredId === v.id;
        
        let color = '#64748B'; // Slate 500
        let scale = 0.12;

        if (isSelected) {
          color = '#C084FC'; // Purple 400
          scale = 0.16;
        } else if (isHovered) {
          color = '#F1F5F9'; // Slate 100
          scale = 0.15;
        }

        // Allow pointer interactions in select, vertex, edge, and face modes
        const interactive = editMode === 'select' || editMode === 'vertex' || editMode === 'edge' || editMode === 'face';

        return (
          <mesh
            key={v.id}
            position={[v.x, v.y, v.z]}
            onPointerDown={(e) => interactive && handlePointerDown(e, v)}
            onPointerOver={(e) => {
              if (interactive) {
                e.stopPropagation();
                setHoveredId(v.id);
              }
            }}
            onPointerOut={() => {
              if (interactive) {
                setHoveredId(null);
              }
            }}
          >
            <sphereGeometry args={[scale, 16, 16]} />
            <meshStandardMaterial
              color={color}
              emissive={isSelected ? '#A855F7' : isHovered ? '#475569' : '#000000'}
              emissiveIntensity={isSelected ? 1.2 : isHovered ? 0.5 : 0}
              roughness={0.1}
              metalness={0.8}
            />
          </mesh>
        );
      })}
    </group>
  );
};

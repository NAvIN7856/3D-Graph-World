import React, { useState } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { Vector3, Quaternion } from 'three';

export const Edges: React.FC = () => {
  const edges = useSceneStore((state) => state.edges);
  const vertices = useSceneStore((state) => state.vertices);
  const selectedEdges = useSceneStore((state) => state.selectedEdges);
  const toggleSelectEdge = useSceneStore((state) => state.toggleSelectEdge);
  const editMode = useSceneStore((state) => state.editMode);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handlePointerDown = (e: any, edgeId: string) => {
    e.stopPropagation();
    if (editMode === 'edge' || editMode === 'select') {
      const isShift = e.shiftKey || e.ctrlKey;
      toggleSelectEdge(edgeId, isShift);
    }
  };

  return (
    <group>
      {edges.map((edge) => {
        const start = vertices.find((v) => v.id === edge.startVertex);
        const end = vertices.find((v) => v.id === edge.endVertex);
        
        if (!start || !end) return null;

        const p1 = new Vector3(start.x, start.y, start.z);
        const p2 = new Vector3(end.x, end.y, end.z);
        
        const dir = new Vector3().subVectors(p2, p1);
        const length = dir.length();
        if (length === 0) return null;
        
        const pos = new Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        
        // Cylinder geometry points along Y-axis. Align Y-axis with dir.
        const alignAxis = new Vector3(0, 1, 0);
        const quaternion = new Quaternion().setFromUnitVectors(alignAxis, dir.clone().normalize());

        const isSelected = selectedEdges.includes(edge.id);
        const isHovered = hoveredId === edge.id;

        let radius = 0.03;
        let color = '#475569'; // Slate 600

        if (isSelected) {
          color = '#C084FC'; // Purple 400
          radius = 0.05;
        } else if (isHovered) {
          color = '#94A3B8'; // Slate 400
          radius = 0.045;
        }

        const interactive = editMode === 'select' || editMode === 'edge';

        return (
          <mesh
            key={edge.id}
            position={pos}
            quaternion={quaternion}
            onPointerDown={(e) => interactive && handlePointerDown(e, edge.id)}
            onPointerOver={(e) => {
              if (interactive) {
                e.stopPropagation();
                setHoveredId(edge.id);
              }
            }}
            onPointerOut={() => {
              if (interactive) {
                setHoveredId(null);
              }
            }}
          >
            <cylinderGeometry args={[radius, radius, length, 8]} />
            <meshStandardMaterial
              color={color}
              emissive={isSelected ? '#A855F7' : isHovered ? '#334155' : '#000000'}
              emissiveIntensity={isSelected ? 1.0 : isHovered ? 0.4 : 0}
              roughness={0.2}
              metalness={0.5}
            />
          </mesh>
        );
      })}
    </group>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { TransformControls } from '@react-three/drei';
import { Vector3, Group } from 'three';

interface CustomTransformProps {
  orbitRef: React.MutableRefObject<any>;
}

export const CustomTransform: React.FC<CustomTransformProps> = ({ orbitRef }) => {
  const transformTool = useSceneStore((state) => state.transformTool);
  const vertices = useSceneStore((state) => state.vertices);
  
  // Selected IDs
  const selectedVertices = useSceneStore((state) => state.selectedVertices);
  const selectedEdges = useSceneStore((state) => state.selectedEdges);
  const selectedFaces = useSceneStore((state) => state.selectedFaces);
  const updateVertexPositions = useSceneStore((state) => state.updateVertexPositions);
  const pushHistory = useSceneStore((state) => state.pushHistory);
  const snappingEnabled = useSceneStore((state) => state.snappingEnabled);
  const snapGridSize = useSceneStore((state) => state.snapGridSize);

  const groupRef = useRef<Group>(null);
  const transformRef = useRef<any>(null);

  // Determine active vertex IDs based on selection
  const activeVertexIds = React.useMemo(() => {
    const ids = new Set<string>();
    
    // Add explicitly selected vertices
    selectedVertices.forEach(id => ids.add(id));
    
    // Add vertices of selected edges
    if (selectedEdges.length > 0) {
      const edges = useSceneStore.getState().edges;
      selectedEdges.forEach(edgeId => {
        const edge = edges.find(e => e.id === edgeId);
        if (edge) {
          ids.add(edge.startVertex);
          ids.add(edge.endVertex);
        }
      });
    }

    // Add vertices of selected faces
    if (selectedFaces.length > 0) {
      const faces = useSceneStore.getState().faces;
      selectedFaces.forEach(faceId => {
        const face = faces.find(f => f.id === faceId);
        if (face) {
          face.vertices.forEach(vId => ids.add(vId));
        }
      });
    }

    return Array.from(ids);
  }, [selectedVertices, selectedEdges, selectedFaces, vertices]);

  // Calculate centroid of active vertices
  const centroid = React.useMemo(() => {
    if (activeVertexIds.length === 0) return null;
    
    const sum = new Vector3(0, 0, 0);
    let count = 0;
    
    activeVertexIds.forEach(id => {
      const v = vertices.find(vertex => vertex.id === id);
      if (v) {
        sum.add(new Vector3(v.x, v.y, v.z));
        count++;
      }
    });

    return count > 0 ? sum.divideScalar(count) : null;
  }, [activeVertexIds, vertices]);

  const [lastPosition, setLastPosition] = useState<Vector3 | null>(null);

  // Position group at centroid when selection changes
  useEffect(() => {
    if (groupRef.current && centroid) {
      groupRef.current.position.copy(centroid);
      groupRef.current.rotation.set(0, 0, 0);
      groupRef.current.scale.set(1, 1, 1);
      setLastPosition(centroid.clone());
    } else {
      setLastPosition(null);
    }
  }, [centroid]);

  // If no transform tool is selected or no items selected, don't render gizmo
  if (transformTool === 'select' || activeVertexIds.length === 0 || !centroid) {
    return null;
  }

  // Map state tool to TransformControls modes
  const mode = transformTool === 'translate' ? 'translate' : transformTool === 'rotate' ? 'rotate' : 'scale';

  const handleTransformChange = () => {
    if (!groupRef.current || !lastPosition) return;

    const currentPos = groupRef.current.position;
    const delta = new Vector3().subVectors(currentPos, lastPosition);

    if (delta.lengthSq() > 0.00001) {
      const updates = activeVertexIds.map(id => {
        const v = vertices.find(vertex => vertex.id === id);
        if (!v) return null;
        
        let newX = v.x + delta.x;
        let newY = v.y + delta.y;
        let newZ = v.z + delta.z;

        if (snappingEnabled && transformTool === 'translate') {
          newX = Math.round(newX / snapGridSize) * snapGridSize;
          newY = Math.round(newY / snapGridSize) * snapGridSize;
          newZ = Math.round(newZ / snapGridSize) * snapGridSize;
        }

        return { id, x: newX, y: newY, z: newZ };
      }).filter((u): u is { id: string; x: number; y: number; z: number } => !!u);

      updateVertexPositions(updates);
      setLastPosition(currentPos.clone());
    }
  };

  const handleMouseDown = () => {
    pushHistory();
    if (orbitRef.current) orbitRef.current.enabled = false;
  };

  const handleMouseUp = () => {
    if (orbitRef.current) orbitRef.current.enabled = true;
    // Reset positions to keep them relative
    if (groupRef.current && centroid) {
      groupRef.current.position.copy(centroid);
      setLastPosition(centroid.clone());
    }
  };

  return (
    <TransformControls
      ref={transformRef}
      mode={mode as any}
      size={0.8}
      onChange={handleTransformChange}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      <group ref={groupRef} />
    </TransformControls>
  );
};

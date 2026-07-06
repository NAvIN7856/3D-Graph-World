import React, { useState, useMemo } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import * as THREE from 'three';

export const Faces: React.FC = () => {
  const faces = useSceneStore((state) => state.faces);
  const vertices = useSceneStore((state) => state.vertices);
  const selectedFaces = useSceneStore((state) => state.selectedFaces);
  const toggleSelectFace = useSceneStore((state) => state.toggleSelectFace);
  const editMode = useSceneStore((state) => state.editMode);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handlePointerDown = (e: any, faceId: string) => {
    e.stopPropagation();
    if (editMode === 'face' || editMode === 'select') {
      const isShift = e.shiftKey || e.ctrlKey;
      toggleSelectFace(faceId, isShift);
    }
  };

  // Build custom buffer geometry for each face
  const renderedFaces = useMemo(() => {
    return faces.map((face) => {
      // Find all vertex coordinates
      const faceVertices = face.vertices
        .map((vId) => vertices.find((v) => v.id === vId))
        .filter((v): v is typeof vertices[0] => !!v);

      if (faceVertices.length < 3) return null;

      // Create geometry arrays
      const positions: number[] = [];
      const indices: number[] = [];

      faceVertices.forEach((v) => {
        positions.push(v.x, v.y, v.z);
      });

      // Triangulate using triangle fan (assuming convex polygon)
      for (let i = 1; i < faceVertices.length - 1; i++) {
        indices.push(0, i, i + 1);
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
      );
      geometry.setIndex(indices);
      geometry.computeVertexNormals();

      const isSelected = selectedFaces.includes(face.id);
      const isHovered = hoveredId === face.id;

      // Material properties based on material type
      let matProps: THREE.MeshStandardMaterialParameters = {
        color: new THREE.Color(face.color || '#A855F7'),
        side: THREE.DoubleSide,
        roughness: 0.4,
        metalness: 0.2,
      };

      switch (face.material) {
        case 'wireframe':
          matProps.wireframe = true;
          break;
        case 'glass':
          matProps.transparent = true;
          matProps.opacity = 0.45;
          matProps.roughness = 0.1;
          matProps.metalness = 0.1;
          break;
        case 'metal':
          matProps.roughness = 0.15;
          matProps.metalness = 0.95;
          break;
        case 'plastic':
          matProps.roughness = 0.6;
          matProps.metalness = 0.1;
          break;
        case 'matte':
          matProps.roughness = 0.9;
          matProps.metalness = 0.0;
          break;
        case 'solid':
        default:
          matProps.roughness = 0.4;
          matProps.metalness = 0.2;
          break;
      }

      if (isSelected) {
        matProps.emissive = new THREE.Color('#c084fc');
        matProps.emissiveIntensity = 0.4;
      } else if (isHovered) {
        matProps.emissive = new THREE.Color('#ffffff');
        matProps.emissiveIntensity = 0.15;
      }

      const interactive = editMode === 'select' || editMode === 'face';

      return {
        id: face.id,
        geometry,
        materialProps: matProps,
        interactive,
      };
    });
  }, [faces, vertices, selectedFaces, hoveredId, editMode]);

  return (
    <group>
      {renderedFaces.map((rf) => {
        if (!rf) return null;
        return (
          <mesh
            key={rf.id}
            geometry={rf.geometry}
            onPointerDown={(e) => rf.interactive && handlePointerDown(e, rf.id)}
            onPointerOver={(e) => {
              if (rf.interactive) {
                e.stopPropagation();
                setHoveredId(rf.id);
              }
            }}
            onPointerOut={() => {
              if (rf.interactive) {
                setHoveredId(null);
              }
            }}
          >
            <meshStandardMaterial {...rf.materialProps} />
          </mesh>
        );
      })}
    </group>
  );
};

import React from 'react';
import { Html } from '@react-three/drei';
import { useSceneStore } from '../../store/sceneStore';
import { Vector3 } from 'three';

export const Labels: React.FC = () => {
  const vertices = useSceneStore((state) => state.vertices);
  const edges = useSceneStore((state) => state.edges);
  const faces = useSceneStore((state) => state.faces);
  
  const selectedVertices = useSceneStore((state) => state.selectedVertices);
  const selectedEdges = useSceneStore((state) => state.selectedEdges);
  const selectedFaces = useSceneStore((state) => state.selectedFaces);

  return (
    <group>
      {/* Coordinates for selected vertices */}
      {selectedVertices.map((vId) => {
        const v = vertices.find((vertex) => vertex.id === vId);
        if (!v) return null;
        return (
          <Html
            key={`lbl-v-${vId}`}
            position={[v.x, v.y + 0.25, v.z]}
            center
            distanceFactor={10}
            className="pointer-events-none select-none"
          >
            <div className="bg-slate-900/90 text-[10px] text-purple-300 font-mono px-1.5 py-0.5 rounded border border-purple-500/40 shadow-lg whitespace-nowrap">
              X:{v.x.toFixed(2)} Y:{v.y.toFixed(2)} Z:{v.z.toFixed(2)}
            </div>
          </Html>
        );
      })}

      {/* Lengths for selected edges */}
      {selectedEdges.map((eId) => {
        const edge = edges.find((e) => e.id === eId);
        if (!edge) return null;
        const start = vertices.find((v) => v.id === edge.startVertex);
        const end = vertices.find((v) => v.id === edge.endVertex);
        if (!start || !end) return null;

        const p1 = new Vector3(start.x, start.y, start.z);
        const p2 = new Vector3(end.x, end.y, end.z);
        const dist = p1.distanceTo(p2);
        const midPoint = new Vector3().addVectors(p1, p2).multiplyScalar(0.5);

        return (
          <Html
            key={`lbl-e-${eId}`}
            position={[midPoint.x, midPoint.y + 0.15, midPoint.z]}
            center
            distanceFactor={10}
            className="pointer-events-none select-none"
          >
            <div className="bg-slate-900/90 text-[10px] text-emerald-300 font-mono px-1.5 py-0.5 rounded border border-emerald-500/40 shadow-lg whitespace-nowrap">
              {dist.toFixed(2)} units
            </div>
          </Html>
        );
      })}

      {/* Area for selected faces */}
      {selectedFaces.map((fId) => {
        const face = faces.find((f) => f.id === fId);
        if (!face) return null;

        // Calculate face centroid and simple area (for triangles/quads)
        const faceVertices = face.vertices
          .map((vId) => vertices.find((v) => v.id === vId))
          .filter((v): v is typeof vertices[0] => !!v);

        if (faceVertices.length < 3) return null;

        const sum = new Vector3();
        faceVertices.forEach((v) => sum.add(new Vector3(v.x, v.y, v.z)));
        const centroid = sum.divideScalar(faceVertices.length);

        // Simple area estimation for triangle/quad
        let area = 0;
        if (faceVertices.length === 3) {
          const a = new Vector3(faceVertices[0].x, faceVertices[0].y, faceVertices[0].z);
          const b = new Vector3(faceVertices[1].x, faceVertices[1].y, faceVertices[1].z);
          const c = new Vector3(faceVertices[2].x, faceVertices[2].y, faceVertices[2].z);
          const ab = new Vector3().subVectors(b, a);
          const ac = new Vector3().subVectors(c, a);
          area = new Vector3().crossVectors(ab, ac).length() * 0.5;
        } else if (faceVertices.length === 4) {
          // Quad: split into two triangles
          const a = new Vector3(faceVertices[0].x, faceVertices[0].y, faceVertices[0].z);
          const b = new Vector3(faceVertices[1].x, faceVertices[1].y, faceVertices[1].z);
          const c = new Vector3(faceVertices[2].x, faceVertices[2].y, faceVertices[2].z);
          const d = new Vector3(faceVertices[3].x, faceVertices[3].y, faceVertices[3].z);
          
          const t1 = new Vector3().crossVectors(new Vector3().subVectors(b, a), new Vector3().subVectors(c, a)).length() * 0.5;
          const t2 = new Vector3().crossVectors(new Vector3().subVectors(c, a), new Vector3().subVectors(d, a)).length() * 0.5;
          area = t1 + t2;
        }

        return (
          <Html
            key={`lbl-f-${fId}`}
            position={[centroid.x, centroid.y + 0.2, centroid.z]}
            center
            distanceFactor={10}
            className="pointer-events-none select-none"
          >
            <div className="bg-slate-900/90 text-[10px] text-cyan-300 font-mono px-1.5 py-0.5 rounded border border-cyan-500/40 shadow-lg whitespace-nowrap">
              {area > 0 ? `${area.toFixed(2)} sq units` : 'Face'}
            </div>
          </Html>
        );
      })}
    </group>
  );
};

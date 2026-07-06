import { Vector3 } from 'three';
import type { Vertex } from '../store/sceneStore';

export function snapToGrid(val: number, step: number): number {
  return Math.round(val / step) * step;
}

export function snapVectorToGrid(vector: Vector3, step: number): Vector3 {
  return new Vector3(
    snapToGrid(vector.x, step),
    snapToGrid(vector.y, step),
    snapToGrid(vector.z, step)
  );
}

export function snapToClosestVertex(
  point: Vector3,
  vertices: Vertex[],
  threshold: number = 0.3
): { snappedPoint: Vector3; vertexId: string | null } {
  let closestDist = Infinity;
  let closestVertex: Vertex | null = null;

  for (const v of vertices) {
    const dist = point.distanceTo(new Vector3(v.x, v.y, v.z));
    if (dist < closestDist) {
      closestDist = dist;
      closestVertex = v;
    }
  }

  if (closestVertex && closestDist <= threshold) {
    return {
      snappedPoint: new Vector3(closestVertex.x, closestVertex.y, closestVertex.z),
      vertexId: closestVertex.id
    };
  }

  return { snappedPoint: point, vertexId: null };
}

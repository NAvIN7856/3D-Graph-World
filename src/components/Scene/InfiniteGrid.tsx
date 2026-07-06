import React from 'react';
import { Grid } from '@react-three/drei';

interface InfiniteGridProps {
  gridSize: number;
}

export const InfiniteGrid: React.FC<InfiniteGridProps> = ({ gridSize }) => {
  return (
    <Grid
      position={[0, -0.01, 0]}
      args={[100, 100]}
      cellSize={gridSize}
      cellThickness={0.8}
      cellColor="#334155"
      sectionSize={gridSize * 5}
      sectionThickness={1.2}
      sectionColor="#A855F7" // Matching purple accent theme
      fadeDistance={40}
      infiniteGrid
    />
  );
};

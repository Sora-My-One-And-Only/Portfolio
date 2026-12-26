import type { FC } from 'react';

/** 8×8 の升目に描いた、小さな印（x, y, 幅, 高さ） */
const ICONS = {
  about: [[3, 0, 2, 2], [2, 3, 4, 2], [1, 5, 6, 3]],
  works: [[0, 0, 3, 3], [5, 0, 3, 3], [0, 5, 3, 3], [5, 5, 3, 3]],
  analysis: [[0, 4, 2, 4], [3, 1, 2, 7], [6, 3, 2, 5]],
  contact: [[0, 6, 2, 2], [3, 4, 2, 4], [6, 1, 2, 7], [1, 1, 2, 2]],
  lines: [[0, 1, 8, 1], [0, 4, 8, 1], [0, 7, 8, 1]],
  shade: [[0, 0, 5, 5], [6, 3, 2, 5], [3, 6, 3, 2]],
  colour: [[0, 0, 4, 4], [4, 4, 4, 4]],
  motion: [[0, 3, 2, 2], [3, 2, 2, 4], [6, 1, 2, 6]],
  os: [[1, 1, 6, 1], [1, 6, 6, 1], [1, 2, 1, 4], [6, 2, 1, 4], [3, 3, 2, 2]],
} satisfies Record<string, [number, number, number, number][]>;

export const Pixels: FC<{ name: keyof typeof ICONS }> = ({ name }) => (
  <svg className="ni-icon" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d={ICONS[name].map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')} /></svg>
);

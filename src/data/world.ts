export const viewport = { width: 400, height: 224 };
export const origin = { x: 200, y: 40 };
export const tile = { halfWidth: 16, halfHeight: 8, count: 10 };

export function project(column: number, row: number) {
  return {
    x: origin.x + (column - row) * tile.halfWidth,
    y: origin.y + (column + row) * tile.halfHeight,
  };
}

export const spawn = project(6.75, 6.75);
export const waypoints = [
  { id: 'work', label: 'Work', position: project(1.4, 7.4), color: 'violet' },
  { id: 'experience', label: 'Experience', position: project(1.6, 1.6), color: 'mint' },
  { id: 'skills', label: 'Skills', position: project(5.1, 8.5), color: 'pink' },
  { id: 'contact', label: 'Contact', position: project(7.4, 1.4), color: 'gold' },
] as const;

export type Point = ReturnType<typeof project>;

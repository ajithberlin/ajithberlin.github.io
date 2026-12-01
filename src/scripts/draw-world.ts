import { project, spawn, tile, viewport, waypoints, type Point } from '../data/world';

const terrain = ['#252653', '#282858', '#2d2b60', '#2d2d64', '#333169'];
const paths = ['#4b4375', '#51477c', '#524b82', '#574e85'];
const beaconLight = { violet: '#c2a2ff', mint: '#7df3cb', pink: '#f5a5d6', gold: '#ffc191' };
const beaconRow = { violet: 0, mint: 1, pink: 0, gold: 2 };

const grove = [
  [0.7, 3.8, 1], [0.85, 8.95, 1.04], [2.0, 8.9, 0.64],
  [2.9, 0.7, 0.82], [4.2, 0.7, 0.64], [5.6, 0.7, 0.92],
  [8.9, 0.8, 1.05], [8.9, 1.8, 0.64], [9, 3.4, 0.95],
  [9.1, 6.8, 0.88], [8.5, 7.8, 0.61], [6.8, 9.2, 0.8], [4.1, 9.2, 0.7],
];

function polygon(ctx: CanvasRenderingContext2D, fill: string, points: [number, number][]) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, fill: string) {
  polygon(ctx, fill, [[x, y - height], [x + width, y], [x, y + height], [x - width, y]]);
}

export function setupAtmosphere(width: number, height: number) {
  const sky = document.createElement('canvas');
  sky.width = width;
  sky.height = height;
  const layer = sky.getContext('2d')!;

  const midnight = layer.createLinearGradient(0, 0, 0, height);
  midnight.addColorStop(0, '#111025');
  midnight.addColorStop(0.62, '#242041');
  midnight.addColorStop(1, '#15122b');
  layer.fillStyle = midnight;
  layer.fillRect(0, 0, width, height);

  const glow = layer.createRadialGradient(width * 0.71, height * 0.52, 0, width * 0.71, height * 0.52, Math.max(width, height) * 0.57);
  glow.addColorStop(0, '#66427a82');
  glow.addColorStop(0.63, '#392e6446');
  glow.addColorStop(1, '#392e6400');
  layer.fillStyle = glow;
  layer.fillRect(0, 0, width, height);

  const starColors = ['#665780', '#6c6091', '#77699b', '#a28ab7'];
  const count = Math.round(Math.min(180, width * height / 1150));
  const stars = Array.from({ length: count }, (_, index) => ({
    x: (index * index * 43 + index * 67 + 9) % width,
    y: (index * 67 + index * index * 7 + 8) % height,
    phase: index * 0.91,
  }));

  stars.forEach(({ x, y }, index) => {
    layer.fillStyle = starColors[index % starColors.length];
    layer.fillRect(x, y, index % 9 === 0 ? 2 : 1, 1);
  });

  return function paintSky(ctx: CanvasRenderingContext2D, time: number) {
    ctx.drawImage(sky, 0, 0);

    for (let index = 0; index < stars.length; index += 8) {
      const { x, y, phase } = stars[index];
      const glowLevel = (1 + Math.sin(time / (660 + index * 8) + phase)) / 2;
      ctx.globalAlpha = 0.28 + glowLevel * 0.6;
      ctx.fillStyle = '#a69ac8';
      ctx.fillRect(x - 2, y, 5, 1);
      ctx.fillRect(x, y - 2, 1, 5);
      ctx.fillStyle = '#e1c8ff';
      ctx.fillRect(x, y, 1, 1);
    }

    for (let index = 0; index < 12; index++) {
      const length = 15 + index * 29 % 32;
      const span = width + length * 2;
      const x = Math.floor((index * 137 + time / (42 + index * 8)) % span) - length;
      const y = Math.floor((0.12 + (index * 31 % 79) / 100) * height);
      ctx.globalAlpha = 0.14 + (index % 3) * 0.065;
      ctx.fillStyle = '#8c70ac';
      ctx.fillRect(x + 8, y, length - 8, 1);
      ctx.fillRect(x + 3, y + 1, length - 3, 1);
      ctx.fillRect(x, y + 3, length - 5, 1);
      ctx.fillRect(x + length - 2, y + 2, 7, 1);
    }

    ctx.globalAlpha = 1;
  };
}

function renderTerrain(ctx: CanvasRenderingContext2D) {
  const { count, halfWidth, halfHeight } = tile;
  const bottom = project(count, count);
  const left = project(0, count);
  const right = project(count, 0);
  const top = project(0, 0);
  const depth = 13;

  polygon(ctx, '#130e2a', [
    [left.x, left.y + 3], [bottom.x, bottom.y + depth + 6], [right.x, right.y + 3],
    [right.x - 8, right.y + depth], [bottom.x, bottom.y + depth + 9], [left.x + 8, left.y + depth],
  ]);
  polygon(ctx, '#352759', [[left.x, left.y], [bottom.x, bottom.y], [bottom.x, bottom.y + depth], [left.x, left.y + depth]]);
  polygon(ctx, '#291f4a', [[bottom.x, bottom.y], [right.x, right.y], [right.x, right.y + depth], [bottom.x, bottom.y + depth]]);
  polygon(ctx, '#4c3b77', [[left.x, left.y], [bottom.x, bottom.y], [bottom.x, bottom.y + 3], [left.x, left.y + 3]]);
  polygon(ctx, '#48346e', [[bottom.x, bottom.y], [right.x, right.y], [right.x, right.y + 3], [bottom.x, bottom.y + 3]]);

  for (let edge = 0; edge < count; edge++) {
    for (const [x, y] of [[left.x + edge * halfWidth, left.y + edge * halfHeight], [right.x - edge * halfWidth, right.y + edge * halfHeight]]) {
      ctx.fillStyle = '#1f183b';
      ctx.fillRect(x, y + 4, 1, 8);
      ctx.fillStyle = edge % 3 === 0 ? '#9b73d7' : '#5a477d';
      ctx.fillRect(x - 1, y + 7, 3, 1);
      ctx.fillRect(x, y + 8, 2, 1);
    }
  }

  polygon(ctx, '#191535', [[top.x, top.y], [right.x, right.y], [bottom.x, bottom.y], [left.x, left.y]]);

  for (let column = 0; column < count; column++) {
    for (let row = 0; row < count; row++) {
      const { x, y } = project(column + 0.5, row + 0.5);
      const variant = (column * 19 + row * 79 + column * row * 11);
      const onPath = (column === 1 && row > 0 && row < 8)
        || (row === 1 && column > 0 && column < 8)
        || (column === 7 && row > 0 && row < 8)
        || (row === 7 && column > 0 && column < 8)
        || (column === 6 && row > 5 && row < 8)
        || (row === 6 && column > 5 && column < 8);
      const palette = onPath ? paths : terrain;

      diamond(ctx, x, y, halfWidth - 0.2, halfHeight - 0.15, '#2c2554');
      diamond(ctx, x, y, halfWidth - 1, halfHeight - 0.7, palette[variant % palette.length]);
      if (onPath) {
        ctx.fillStyle = '#766195';
        ctx.fillRect(x - 3, y + variant % 3 - 2, 3, 1);
        ctx.fillStyle = '#3b335f';
        ctx.fillRect(x + 4, y + 2, 3, 1);
      } else if (variant % 4 !== 0) {
        ctx.fillStyle = variant % 5 === 0 ? '#706596' : '#474678';
        ctx.fillRect(x - 4 + variant % 6, y - 2, 2, 1);
        ctx.fillRect(x + 3, y + 2, 1, 1);
      }
    }
  }

  for (const [column, row] of [[1, 4], [1, 6], [3, 7], [5, 7], [6, 1], [7, 4], [7, 6], [9, 9], [9, 5], [4, 1]]) {
    const { x, y } = project(column, row);
    diamond(ctx, x, y, 4, 2, '#292143');
    ctx.fillStyle = '#221b3c';
    ctx.fillRect(x - 1, y - 5, 3, 5);
    ctx.fillStyle = '#cf99ec';
    ctx.fillRect(x - 1, y - 5, 2, 2);
    ctx.fillStyle = '#f6c7fd';
    ctx.fillRect(x - 1, y - 5, 1, 1);
  }

  for (const [column, row] of [[3.6, 4.5], [4.2, 4.5], [3.4, 5.25], [4.7, 5.1]]) {
    const { x, y } = project(column, row);
    diamond(ctx, x, y + 1, 5, 2, '#1f1a3a');
    polygon(ctx, '#514678', [[x - 4, y], [x - 3, y - 4], [x + 1, y - 6], [x + 4, y - 2], [x + 3, y + 1]]);
    polygon(ctx, '#776395', [[x - 3, y - 4], [x + 1, y - 6], [x + 2, y - 3], [x - 2, y - 2]]);
    ctx.fillStyle = '#9a80ca';
    ctx.fillRect(x - 1, y - 4, 1, 1);
  }

  for (const [column, row] of [[0.7, 6], [3, 8.5], [5.8, 8.4], [8.2, 6.2], [8.4, 4.9], [4.9, 2.5], [5.9, 3.8], [4.3, 6.0]]) {
    const { x, y } = project(column, row);
    ctx.fillStyle = '#6275a3';
    ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 2);
    ctx.fillRect(Math.round(x) + 3, Math.round(y) + 1, 1, 2);
    ctx.fillStyle = '#d08bd2';
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 1);
    ctx.fillRect(Math.round(x) + 3, Math.round(y), 1, 1);
  }

  for (const waypoint of waypoints) {
    const { x, y } = waypoint.position;
    diamond(ctx, Math.round(x), Math.round(y) + 2, 20, 10, '#1d183b');
    diamond(ctx, Math.round(x), Math.round(y), 18, 8, '#69568f');
    diamond(ctx, Math.round(x), Math.round(y), 16, 7, '#3a315e');
  }

  const { x, y } = spawn;
  diamond(ctx, x, y, 21, 10, '#72659c');
  diamond(ctx, x, y, 19, 9, '#4c467b');
  diamond(ctx, x, y, 13, 6, '#665c9a');
  diamond(ctx, x, y, 10, 4, '#555084');
}

function pine(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(size, size);
  diamond(ctx, 1, 1, 12, 5, '#201a3d');
  ctx.fillStyle = '#211934';
  ctx.fillRect(-2, -8, 4, 9);

  polygon(ctx, '#201931', [[0, -39], [-2, -33], [-10, -22], [-6, -22], [-13, -11], [-9, -11], [-15, -2], [0, -5], [14, -2], [8, -12], [12, -12], [5, -23], [9, -23], [2, -35]]);
  polygon(ctx, '#2e3860', [[0, -34], [-7, -23], [-3, -23], [-10, -12], [-6, -12], [-12, -5], [0, -8], [11, -5], [5, -14], [8, -14], [2, -24], [5, -24]]);
  polygon(ctx, '#495284', [[0, -35], [-6, -24], [-2, -25], [-8, -14], [-2, -16], [-10, -7], [0, -11], [2, -17], [0, -20], [2, -26]]);
  polygon(ctx, '#5f6596', [[0, -33], [-4, -25], [0, -27]]);
  ctx.fillStyle = '#7179aa';
  ctx.fillRect(-3, -20, 2, 1);
  ctx.fillRect(-6, -12, 2, 1);
  ctx.restore();
}

type Sprites = { idle: HTMLImageElement; walk: HTMLImageElement; markers: HTMLImageElement };
type Scout = Point & { facing: number };

export function setupWorld(ctx: CanvasRenderingContext2D, sprites: Sprites) {
  const backdrop = document.createElement('canvas');
  backdrop.width = viewport.width;
  backdrop.height = viewport.height;
  const layer = backdrop.getContext('2d')!;
  renderTerrain(layer);

  const trees = grove.map(([column, row, size]) => {
    const { x, y } = project(column, row);
    return { y, paint: () => pine(ctx, x, y, size) };
  });

  const markers = waypoints.map(({ position: { x, y }, color }) => {
    return {
      y,
      paint: (time: number, selected: boolean) => {
        if (selected) {
          ctx.globalAlpha = 0.6;
          diamond(ctx, Math.round(x), Math.round(y), 18, 8, beaconLight[color]);
          ctx.globalAlpha = 1;
        }
        const frame = Math.floor(time / 190) % 4;
        ctx.drawImage(sprites.markers, frame * 32, beaconRow[color] * 38, 32, 38, Math.round(x) - 16, Math.round(y) - 29, 32, 38);
      },
    };
  });

  const props = [
    ...trees.map((tree) => ({ y: tree.y, paint: () => tree.paint() })),
    ...markers.map((marker, index) => ({
      y: marker.y,
      paint: (time: number, selected: number) => marker.paint(time, selected === index),
    })),
  ].sort((a, b) => a.y - b.y);

  return function paint(offset: Point, scout: Scout, moving: boolean, time: number, selected: number) {
    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(backdrop, 0, 0);
    const x = Math.round(scout.x);
    const y = Math.round(scout.y);
    const frame = Math.floor(time / (moving ? 100 : 300)) % 4;
    let characterDrawn = false;

    function drawScout() {
      diamond(ctx, x, y + 2, 10, 4, '#231c3c');
      ctx.drawImage(sprites[moving ? 'walk' : 'idle'], frame * 24, scout.facing * 28, 24, 28, x - 12, y - 25, 24, 28);
      characterDrawn = true;
    }

    for (const prop of props) {
      if (!characterDrawn && prop.y > scout.y) drawScout();
      prop.paint(time, selected);
    }
    if (!characterDrawn) drawScout();
    ctx.restore();
  };
}

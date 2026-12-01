// @ts-check

/** @typedef {{ x: number, y: number }} Cell */
/** @typedef {'up' | 'down' | 'left' | 'right'} Direction */
/** @typedef {{ body: Cell[], direction: Direction, turn: Direction | null, collected: number, total: number, food: Cell | null }} Serpent */

export const board = { columns: 18, rows: 11 };

/** @type {Record<Direction, Cell>} */
const vectors = {
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  up: { x: 0, y: -1 },
};
const directions = /** @type {Direction[]} */ (Object.keys(vectors));
const opposites = { right: 'left', left: 'right', up: 'down', down: 'up' };

/** @param {Cell} cell */
const key = ({ x, y }) => y * board.columns + x;

/** @param {Cell} cell */
const inside = ({ x, y }) => x >= 0 && x < board.columns && y >= 0 && y < board.rows;

/** @param {Cell} cell @param {Direction} direction */
function neighbor(cell, direction) {
  const delta = vectors[direction];
  return { x: cell.x + delta.x, y: cell.y + delta.y };
}

/** @param {Serpent} game */
function nextFood(game) {
  if (game.collected === game.total) return null;

  const head = game.body[0];
  const occupied = new Set(game.body.map(key));
  const options = [];

  for (let y = 1; y < board.rows - 1; y++) {
    for (let x = 1; x < board.columns - 1; x++) {
      const distance = Math.abs(x - head.x) + Math.abs(y - head.y);
      const cell = { x, y };
      if (distance >= 5 && distance <= 8 && !occupied.has(key(cell))) options.push(cell);
    }
  }

  return options[(game.collected * 31 + 11) % options.length];
}

/** @param {number} total */
export function createGame(total) {
  /** @type {Serpent} */
  const game = { body: [], direction: 'right', turn: null, collected: 0, total, food: null };
  resetSnake(game);
  return game;
}

/** @param {Serpent} game */
export function resetSnake(game) {
  game.body = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
  game.direction = 'right';
  game.turn = null;
  if (!game.food || game.body.some((cell) => key(cell) === key(/** @type {Cell} */ (game.food)))) {
    game.food = nextFood(game);
  }
}

/** @param {Serpent} game @param {Direction} direction */
export function steer(game, direction) {
  if (game.turn || direction === opposites[game.direction]) return false;
  if (direction !== game.direction) game.turn = direction;
  return true;
}

/** @param {Serpent} game @param {Cell} food */
function automaticDirection(game, food) {
  const head = game.body[0];
  const blocked = new Set(game.body.slice(0, -1).map(key));
  const visited = new Set([key(head)]);
  /** @type {{ cell: Cell, first: Direction }[]} */
  const queue = [];

  for (const direction of directions) {
    const cell = neighbor(head, direction);
    if (direction === opposites[game.direction] || !inside(cell) || blocked.has(key(cell))) continue;
    visited.add(key(cell));
    queue.push({ cell, first: direction });
  }

  for (let index = 0; index < queue.length; index++) {
    const { cell, first } = queue[index];
    if (key(cell) === key(food)) return first;
    for (const direction of directions) {
      const next = neighbor(cell, direction);
      const id = key(next);
      if (!inside(next) || blocked.has(id) || visited.has(id)) continue;
      visited.add(id);
      queue.push({ cell: next, first });
    }
  }

  return queue[0]?.first ?? game.direction;
}

/** @param {Serpent} game @param {'auto' | 'manual'} mode */
export function step(game, mode) {
  if (!game.food) return 'complete';
  const direction = mode === 'auto' ? automaticDirection(game, game.food) : game.turn ?? game.direction;
  const next = neighbor(game.body[0], direction);
  const collected = inside(next) && key(next) === key(game.food);
  const grows = collected && game.body.length < 11;
  const occupied = grows ? game.body : game.body.slice(0, -1);

  if (!inside(next) || occupied.some((cell) => key(cell) === key(next))) return 'collision';

  game.direction = direction;
  game.turn = null;
  game.body.unshift(next);
  if (!grows) game.body.pop();
  if (!collected) return 'move';

  game.collected += 1;
  game.food = nextFood(game);
  return 'collect';
}

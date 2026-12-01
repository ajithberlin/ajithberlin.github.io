import { collectibles } from '../data/resume';
import { board, createGame, resetSnake, steer, step, type Direction, type Serpent } from './skill-serpent.mjs';

const cellSize = 16;
const hues: Record<string, string> = { violet: '#c7adff', mint: '#96efcf', gold: '#ffd09b', pink: '#f5aed9' };
const keys: Record<string, Direction> = {
  arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
};
type Phase = 'running' | 'paused' | 'ready' | 'collision' | 'complete';

function boardLayer() {
  const layer = document.createElement('canvas');
  layer.width = board.columns * cellSize;
  layer.height = board.rows * cellSize;
  const context = layer.getContext('2d');
  if (!context) return layer;
  context.fillStyle = '#161128';
  context.fillRect(0, 0, layer.width, layer.height);
  for (let y = 0; y < board.rows; y++) {
    for (let x = 0; x < board.columns; x++) {
      const border = !y || !x || y === board.rows - 1 || x === board.columns - 1;
      context.fillStyle = border ? '#2e2248' : (x + y) % 2 ? '#211a36' : '#241c3a';
      context.fillRect(x * cellSize + 1, y * cellSize + 1, cellSize - 1, cellSize - 1);
      if (border || (x + 3 * y) % 9 === 0) {
        context.fillStyle = border ? '#4a3862' : '#3f3157';
        context.fillRect(x * cellSize + 8, y * cellSize + 8, 1, 1);
      }
    }
  }
  return layer;
}

function drawGame(context: CanvasRenderingContext2D, layer: HTMLCanvasElement, game: Serpent) {
  context.drawImage(layer, 0, 0);

  if (game.food) {
    const x = game.food.x * cellSize;
    const y = game.food.y * cellSize;
    context.fillStyle = '#59416b';
    context.fillRect(x + 2, y + 7, 13, 3);
    context.fillRect(x + 7, y + 2, 3, 13);
    context.fillStyle = hues[collectibles[game.collected].color];
    context.fillRect(x + 4, y + 6, 9, 5);
    context.fillRect(x + 6, y + 4, 5, 9);
    context.fillStyle = '#fff0fa';
    context.fillRect(x + 7, y + 6, 2, 2);
    context.fillRect(x + 13, y + 3, 1, 1);
  }

  for (let index = game.body.length - 1; index >= 0; index--) {
    const { x, y } = game.body[index];
    const left = x * cellSize;
    const top = y * cellSize;
    const head = index === 0;
    context.fillStyle = '#17122a';
    context.fillRect(left + 2, top + 3, 13, 13);
    context.fillStyle = head ? '#9df4d5' : index % 2 ? '#8d6dd6' : '#795abf';
    context.fillRect(left + 3, top + 2, 10, 12);
    context.fillRect(left + 2, top + 4, 12, 8);
    context.fillStyle = head ? '#54a895' : '#5a428c';
    context.fillRect(left + 3, top + 12, 10, 2);
    context.fillStyle = head ? '#d8fff2' : '#bd9ff2';
    context.fillRect(left + 4, top + 3, 7, 2);

    if (head) {
      const sideways = game.direction === 'left' || game.direction === 'right';
      const eyeX = game.direction === 'left' ? 4 : 10;
      const eyeY = game.direction === 'up' ? 4 : 9;
      context.fillStyle = '#251b37';
      context.fillRect(left + (sideways ? eyeX : 4), top + (sideways ? 5 : eyeY), 2, 2);
      context.fillRect(left + (sideways ? eyeX : 10), top + (sideways ? 9 : eyeY), 2, 2);
    }
  }
}

export function mountSkillSerpent(arcade: HTMLElement) {
  const canvas = arcade.querySelector('canvas');
  const context = canvas?.getContext('2d');
  const score = arcade.querySelector('[data-score]');
  const modeLabel = arcade.querySelector('[data-game-mode]');
  const caption = arcade.querySelector('[data-skill-caption]');
  const nextLabel = arcade.querySelector('[data-next-skill]');
  const nextGroup = arcade.querySelector('[data-next-category]');
  const lastLabel = arcade.querySelector('[data-last-skill]');
  const status = arcade.querySelector('[data-serpent-status]');
  const token = arcade.querySelector<HTMLElement>('[data-token]');
  const modeButton = arcade.querySelector<HTMLButtonElement>('[data-serpent-mode]');
  const pauseButton = arcade.querySelector<HTMLButtonElement>('[data-serpent-pause]');
  const resetButton = arcade.querySelector<HTMLButtonElement>('[data-serpent-reset]');
  if (!canvas || !context || !score || !modeLabel || !caption || !nextLabel || !nextGroup || !lastLabel
    || !status || !token || !modeButton || !pauseButton || !resetButton) return;

  const layer = boardLayer();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let game = createGame(collectibles.length);
  let mode: 'auto' | 'manual' = 'auto';
  let phase: Phase = reducedMotion.matches ? 'paused' : 'running';
  let visible = !('IntersectionObserver' in window);
  let timer: number | undefined;

  function render() {
    const next = collectibles[game.collected];
    const last = collectibles[game.collected - 1];
    score!.textContent = String(game.collected);
    caption!.textContent = next ? 'Up next' : 'Collection complete';
    nextLabel!.textContent = next?.label ?? 'All collected';
    nextGroup!.textContent = next?.group ?? 'Restart to play again.';
    token!.style.setProperty('--gem', next ? hues[next.color] : hues.mint);
    lastLabel!.textContent = last?.label ?? 'None yet';
    modeButton!.textContent = mode === 'auto' ? 'Take control' : 'Switch to autoplay';
    modeButton!.disabled = phase === 'complete';
    pauseButton!.textContent = phase === 'paused' ? 'Resume' : 'Pause';
    pauseButton!.disabled = phase === 'ready' || phase === 'collision' || phase === 'complete';
    modeLabel!.textContent = {
      running: mode === 'auto' ? 'Autoplay' : 'Manual control',
      paused: 'Paused',
      ready: 'Choose a direction',
      collision: 'Hit a wall or tail. Choose a direction to try again.',
      complete: 'Collection complete',
    }[phase];
    drawGame(context!, layer, game);
  }

  function schedule() {
    window.clearTimeout(timer);
    if (phase === 'running' && visible && !document.hidden) {
      timer = window.setTimeout(tick, mode === 'auto' ? 125 : 160);
    }
  }

  function tick() {
    const outcome = step(game, mode);
    if (outcome === 'collision') {
      resetSnake(game);
      if (mode === 'manual') {
        phase = 'collision';
        status!.textContent = 'Hit a wall or tail. Your collection is saved.';
      }
    } else if (!game.food) {
      phase = 'complete';
      status!.textContent = 'All skills and interests collected.';
    } else if (outcome === 'collect' && mode === 'manual') {
      status!.textContent = 'Collected ' + collectibles[game.collected - 1].label;
    }
    render();
    schedule();
  }

  function takeDirection(direction: Direction) {
    if (phase === 'complete') return;
    const takingControl = mode === 'auto';
    if (!steer(game, direction)) return;
    mode = 'manual';
    if (takingControl || phase !== 'running') {
      phase = 'running';
      render();
      schedule();
    }
  }

  canvas.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (event.altKey || event.ctrlKey || event.metaKey || !Object.hasOwn(keys, key)) return;
    event.preventDefault();
    takeDirection(keys[key]);
  });
  for (const button of arcade.querySelectorAll<HTMLButtonElement>('[data-direction]')) {
    button.addEventListener('click', () => takeDirection(button.dataset.direction as Direction));
  }
  modeButton.addEventListener('click', () => {
    mode = mode === 'auto' ? 'manual' : 'auto';
    phase = mode === 'manual' ? 'ready' : 'running';
    game.turn = null;
    if (mode === 'manual') canvas.focus({ preventScroll: true });
    render();
    schedule();
  });
  pauseButton.addEventListener('click', () => {
    phase = phase === 'paused' ? 'running' : 'paused';
    render();
    schedule();
  });
  resetButton.addEventListener('click', () => {
    game = createGame(collectibles.length);
    status.textContent = 'Collection restarted.';
    phase = mode === 'manual' ? 'ready' : reducedMotion.matches ? 'paused' : 'running';
    render();
    schedule();
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && phase === 'running') {
      phase = 'paused';
      render();
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: 0.2 }).observe(arcade);
  }

  render();
  arcade.hidden = false;
  schedule();
}

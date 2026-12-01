import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, steer, step, resetSnake, board } from '../src/scripts/skill-serpent.mjs';

test('autoplay collects the entire catalog without collisions', () => {
  const game = createGame(61);
  let moves = 0;
  while (game.food && moves < 1_500) {
    assert.notEqual(step(game, 'auto'), 'collision');
    moves += 1;
  }
  assert.equal(game.collected, 61);
  assert.equal(game.food, null);
  assert.equal(step(game, 'auto'), 'complete');
});

test('manual control buffers one legal turn and rejects reversing into the body', () => {
  const game = createGame(3);
  assert.equal(steer(game, 'left'), false);
  assert.equal(steer(game, 'up'), true);
  assert.equal(steer(game, 'left'), false);
  const start = game.body[0];
  assert.equal(step(game, 'manual'), 'move');
  assert.deepEqual(game.body[0], { x: start.x, y: start.y - 1 });
  assert.equal(steer(game, 'left'), true);
  step(game, 'manual');
  assert.deepEqual(game.body[0], { x: start.x - 1, y: start.y - 1 });
});

test('a collision leaves progress intact and a fresh snake can continue', () => {
  const game = createGame(3);
  game.food = { x: game.body[0].x + 1, y: game.body[0].y };
  assert.equal(step(game, 'manual'), 'collect');
  const food = game.food;
  game.body = [{ x: board.columns - 1, y: 0 }, { x: board.columns - 2, y: 0 }];
  assert.equal(step(game, 'manual'), 'collision');
  resetSnake(game);
  assert.equal(game.collected, 1);
  assert.ok(game.food);
  assert.notDeepEqual(game.body[0], food);
});

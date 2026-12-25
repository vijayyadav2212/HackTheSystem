import test from 'node:test';
import assert from 'node:assert/strict';
import { missions, decode, isCorrect, run, score } from '../src/games/engine.ts';
test('five missions, every stage solvable', () => {
  assert.equal(missions.length, 5);
  for (const m of missions) for (const v of m.variants) for (const s of v) assert.ok(isCorrect(s, s.answer));
});
test('encoded puzzles decode to their answers', () => {
  for (const m of missions) for (const v of m.variants) for (const s of v) {
    const code = s.files['signal.b64'] ?? s.files['cipher.txt'];
    if (code) assert.equal(decode(code), s.answer);
  }
});
test('commands and scoring', () => {
  assert.match(run(missions[0].variants[0][0], 'nope'), /Unknown/);
  assert.equal(score(100, 1, 1), 60);
});

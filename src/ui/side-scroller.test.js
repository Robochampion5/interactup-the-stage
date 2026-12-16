import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpolate } from './side-scroller.js';

test('interpolate clamps and blends between points', () => {
  const p = [[0, 0], [100, 0.5], [100, 0.75], [300, 1]];
  assert.equal(interpolate(p, -5), 0);
  assert.equal(interpolate(p, 50), 0.25);
  assert.equal(interpolate(p, 200), 0.875);
  assert.equal(interpolate(p, 999), 1);
});

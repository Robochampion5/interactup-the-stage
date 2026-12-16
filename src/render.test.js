import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as render from './render.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url)));

test('no page heading or intro prints a missing field', () => {
  for (const [name, fn] of Object.entries(render)) {
    if (/(Head|Intro)$/.test(name)) assert.doesNotMatch(String(fn(site)), />\s*(undefined|NaN|\[object Object\])\s*</, name);
  }
});

/**
 * Formation slots: sideways units leave every helmet visible, and the front
 * rank leads whichever way the unit faces.
 *
 * Run with: npm test
 */

import assert from 'node:assert/strict';

import { test } from 'vitest';

import { formation } from '../src/battle/battleFormation.js';
import { BATTLE_MAX_SOLDIERS_PER_UNIT } from '../src/constants.js';

/** The widest helmet dome (warriorSprites HAT_ROWS), and a dome with its crest. */
const HELMET_W = 14;
const HELMET_H = 16;

test('no two helmets overlap in a sideways formation', () => {
  for (const facing of ['left', 'right'] as const) {
    for (const wide of [false, true]) {
      for (let n = 1; n <= BATTLE_MAX_SOLDIERS_PER_UNIT; n++) {
        const slots = formation(n, facing, wide);
        assert.equal(slots.length, n);
        slots.forEach((a, i) =>
          slots.slice(i + 1).forEach((b) => {
            const apart = Math.abs(a.dx - b.dx) >= HELMET_W || Math.abs(a.dy - b.dy) >= HELMET_H;
            assert.ok(apart, `${n} men facing ${facing}: ${JSON.stringify([a, b])}`);
          }),
        );
      }
    }
  }
});

test('the front rank is the one nearest the enemy', () => {
  const n = BATTLE_MAX_SOLDIERS_PER_UNIT;
  const lead = (f: 'up' | 'down' | 'left' | 'right') => {
    const s = formation(n, f);
    return [s[0], s[n - 1]] as const;
  };
  const [rf, rb] = lead('right');
  assert.ok(rf.dx > rb.dx);
  const [lf, lb] = lead('left');
  assert.ok(lf.dx < lb.dx);
  const [df, db] = lead('down');
  assert.ok(df.dy > db.dy);
  const [uf, ub] = lead('up');
  assert.ok(uf.dy < ub.dy);
});

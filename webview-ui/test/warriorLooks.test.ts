/**
 * Battlefield soldiers: every army in battles/scenarios/ has a wardrobe, units
 * named after a people or a guard wear their own dress, and each look draws a
 * full set of frames.
 *
 * Run with: npm test
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { test } from 'vitest';

import { yearOf } from '../src/battle/battleEffects.js';
import type { Scenario } from '../src/battle/battleTypes.js';
import { hasWardrobe, warriorLookFor } from '../src/office/sprites/warriorLooks.js';
import { getWarriorSprites, WARRIOR_H, WARRIOR_W } from '../src/office/sprites/warriorSprites.js';
import { Direction } from '../src/office/types.js';

const dir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'battles',
  'scenarios',
);
const scenarios = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as Scenario);

function lookOf(battle: string, unitName: RegExp) {
  const s = scenarios.find((x) => x.id === battle)!;
  const u = s.units.find((x) => unitName.test(x.name));
  assert.ok(u, `${battle}: no unit matches ${unitName}`);
  const side = s.sides.find((x) => x.id === u.side)!;
  return warriorLookFor({
    flag: side.flag,
    color: side.color,
    year: yearOf(s.year),
    type: u.type,
    name: u.name,
  });
}

test('every scenario side has a wardrobe', () => {
  assert.ok(scenarios.length > 0);
  for (const s of scenarios) {
    for (const side of s.sides) {
      assert.ok(side.flag && hasWardrobe(side.flag), `${s.id}: ${side.name} (${side.flag})`);
    }
  }
});

test('every unit draws complete frames within the sprite box, on foot and mounted', () => {
  for (const s of scenarios) {
    for (const u of s.units) {
      const side = s.sides.find((x) => x.id === u.side)!;
      const look = warriorLookFor({
        flag: side.flag,
        color: side.color,
        year: yearOf(s.year),
        type: u.type,
        name: u.name,
      });
      for (const mounted of [false, true]) {
        const sprites = getWarriorSprites(look, 0, mounted);
        for (const d of Object.values(Direction)) {
          assert.equal(sprites.walk[d].length, 4);
          assert.equal(sprites.fight[d].length, 2);
          for (const frame of [...sprites.walk[d], ...sprites.fight[d]]) {
            assert.equal(frame.length, WARRIOR_H);
            assert.ok(frame.every((row) => row.length === WARRIOR_W));
            for (const c of frame.flat()) assert.match(c, /^(#[0-9a-f]{6})?$/i, `${s.id}/${u.id}`);
          }
        }
      }
    }
  }
});

test('marching and fighting frames actually move', () => {
  const look = lookOf('cannae', /Roman legions/);
  const { walk, fight } = getWarriorSprites(look, 0);
  for (const d of Object.values(Direction)) {
    assert.notDeepEqual(walk[d][0], walk[d][1]);
    assert.notDeepEqual(walk[d][0], walk[d][2]);
    assert.notDeepEqual(fight[d][0], fight[d][1]);
  }
});

test('peoples and guards wear their own dress', () => {
  assert.equal(lookOf('constantinople', /^Janissaries/).hat.shape, 'tall');
  assert.equal(lookOf('manzikert', /^Varangian/).weapon, 'axe');
  assert.equal(lookOf('agincourt', /^Longbowmen/).weapon, 'bow');
  assert.equal(lookOf('gaugamela', /^Pezhetairoi/).weapon, 'pike');
  assert.notEqual(lookOf('waterloo', /Prussian/), lookOf('waterloo', /^Centre infantry/));
  // The nation named first dresses a mixed command.
  assert.equal(lookOf('world-war-i', /^Desert Mounted Corps/).hat.shape, 'slouch');
  assert.equal(lookOf('world-war-i', /^Austro-Hungarian Balkan/).hat.shape, 'cap');
});

test('Axis armies are not dressed as the country they occupy', () => {
  const german = lookOf('stalingrad', /^6th Army assault/);
  assert.equal(lookOf('world-war-ii', /^OB West/), german);
  assert.equal(lookOf('world-war-ii', /^Army Group C in Italy/), german);
  assert.notEqual(lookOf('world-war-ii', /^Italian 10th/), german);
});

test('gunners carry no weapon and an unknown army still gets dressed', () => {
  assert.equal(lookOf('waterloo', /^Grande Batterie/).weapon, 'none');
  const color = scenarios[0].sides[0].color;
  const plain = warriorLookFor({ color, year: 1200, type: 'infantry', name: 'Levy' });
  assert.equal(plain.torso, color);
  assert.equal(warriorLookFor({ color, year: 1950, type: 'infantry', name: 'X' }).weapon, 'rifle');
});

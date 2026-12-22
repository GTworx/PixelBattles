/**
 * Battlefield soldiers: the office characters' heads on drawn bodies, dressed
 * by a WarriorLook (headgear, coat, shield, weapon). Every look gets a marching
 * cycle and a two-frame fight in all four directions. Which look a unit wears
 * is decided in warriorLooks.ts; this file only draws.
 *
 * Coordinates below are those of the 16×32 character frames; the canvas adds a
 * margin around them for spears, plumes and shields.
 */
import type { SpriteData } from '../types.js';
import { Direction } from '../types.js';
import { flipSpriteHorizontal, getCharacterSprites } from './spriteData.js';

const MARGIN_X = 10;
const MARGIN_TOP = 8;
export const WARRIOR_W = 16 + MARGIN_X * 2;
export const WARRIOR_H = 32 + MARGIN_TOP;

export interface Hat {
  shape:
    'dome' | 'cone' | 'wide' | 'tall' | 'shako' | 'turban' | 'cap' | 'slouch' | 'hood' | 'bare';
  color: string;
  crest?: { kind: 'horsehair' | 'feathers' | 'plume' | 'spike' | 'comb'; color: string };
  /** Cheek pieces, mail or cloth hanging round the face and neck. */
  guard?: string;
  /** Band or badge at the front. */
  badge?: string;
}

export interface Shield {
  shape: 'round' | 'oval' | 'kite' | 'heater';
  color: string;
  rim: string;
  emblem: 'boss' | 'cross' | 'ring' | 'plain';
  emblemColor: string;
}

export type WarriorWeapon =
  | 'spear'
  | 'pike'
  | 'javelin'
  | 'sword'
  | 'sabre'
  | 'axe'
  | 'bow'
  | 'crossbow'
  | 'sling'
  | 'musket'
  | 'rifle'
  | 'none';

export interface WarriorLook {
  hat: Hat;
  torso: string;
  sleeves: string;
  legs: string;
  boots: string;
  belt: string;
  trim?: { kind: 'crossbelts' | 'cross' | 'stripe' | 'metal'; color: string };
  cape?: string;
  shield?: Shield;
  weapon: WarriorWeapon;
}

type Facing4 = Record<Direction, SpriteData[]>;
export interface WarriorSprites {
  /** Four frames; index 1 is also the standing pose. */
  walk: Facing4;
  /** Two frames: weapon drawn back, weapon home. */
  fight: Facing4;
}

const SKIN = ['#e9a384', '#e9a384', '#6b4a39', '#b67352', '#e9a384', '#fcd6c4'];
const WOOD = '#8a5a33';
const WOOD_DARK = '#5c3a20';
const STEEL = '#b4bdc8';
const STEEL_LIGHT = '#f2f5f8';
const STEEL_DARK = '#7b8492';
const GUNMETAL = '#4a4d55';
const BRASS = '#d0a03c';
const STRING = '#e8e2d0';

/** Scale a colour's brightness: < 1 darkens, > 1 lightens. */
function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift: number) =>
    Math.max(0, Math.min(255, Math.round(((n >> shift) & 255) * f + (f > 1 ? (f - 1) * 40 : 0))));
  return `#${[ch(16), ch(8), ch(0)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

type View = 'front' | 'back' | 'side';
/** legs: -1/0/1 stride; strike: null marching, 0 drawn back, 1 home. */
interface Pose {
  legs: -1 | 0 | 1;
  strike: 0 | 1 | null;
}

class Grid {
  readonly px: string[][] = Array.from({ length: WARRIOR_H }, () =>
    new Array<string>(WARRIOR_W).fill(''),
  );
  private dy = 0;
  /** Vertical offset for what follows (the step's bob). */
  offset(dy: number): void {
    this.dy = dy;
  }
  set(x: number, y: number, c: string): void {
    const cx = x + MARGIN_X;
    const cy = y + MARGIN_TOP + this.dy;
    if (cx >= 0 && cy >= 0 && cx < WARRIOR_W && cy < WARRIOR_H) this.px[cy][cx] = c;
  }
  rect(x0: number, y0: number, x1: number, y1: number, c: string): void {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
    }
  }
  /** String picture; `.` is transparent. */
  art(x: number, y: number, rows: string[], pal: Record<string, string>): void {
    rows.forEach((r, j) =>
      [...r].forEach((ch, i) => {
        if (ch !== '.') this.set(x + i, y + j, pal[ch] ?? '');
      }),
    );
  }
}

function ramp(c: string): Record<string, string> {
  return { o: shade(c, 0.42), s: shade(c, 0.74), h: c, H: shade(c, 1.28) };
}

// ── Head ────────────────────────────────────────────────────────

const HAT_ROWS: Record<Exclude<Hat['shape'], 'bare'>, { y: number; rows: string[] }> = {
  dome: {
    y: 3,
    rows: [
      '.....oooooo.....',
      '...oohhhhhhoo...',
      '..ohHHHhhhhhho..',
      '..ohHHhhhhhhho..',
      '.ohhHhhhhhhhhso.',
      '.ohhhhhhhhhhsso.',
      '.ohhhhhhhhhhsso.',
      '.osssssssssssso.',
      '.oooooooooooooo.',
    ],
  },
  cone: {
    y: 1,
    rows: [
      '.......oo.......',
      '......oHho......',
      '.....ohHhso.....',
      '....ohHHhhso....',
      '...ohHHhhhhso...',
      '..ohhHhhhhhhso..',
      '..ohhHhhhhhhso..',
      '.ohhhhhhhhhhsso.',
      '.ohhhhhhhhhhsso.',
      '.osssssssssssso.',
      '.oooooooooooooo.',
    ],
  },
  wide: {
    y: 4,
    rows: [
      '.....oooooo.....',
      '...oohhhhhhoo...',
      '..ohHHHhhhhhso..',
      '..ohHHhhhhhhso..',
      '..ohhhhhhhhhso..',
      '.ohhhhhhhhhhhso.',
      'ohhhhhhhhhhhhsso',
      'oooooooooooooooo',
    ],
  },
  tall: {
    y: -1,
    rows: [
      '...oooooooooo...',
      '..ohHHhhhhhhso..',
      '..ohHHhhhhhhso..',
      '..ohHhhhhhhhso..',
      '..ohHhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..osssssssssso..',
      '.oooooooooooooo.',
      '.oooooooooooooo.',
    ],
  },
  shako: {
    y: 2,
    rows: [
      '..oooooooooooo..',
      '..ohHHhhhhhhso..',
      '..ohHhhhhhhhso..',
      '...ohhhhhhhso...',
      '...ohhhhhhhso...',
      '...ohhhhhhhso...',
      '...ohhhhhhhso...',
      '...osssssssso...',
      '..oooooooooooo..',
      '..oooooooooooo..',
    ],
  },
  turban: {
    y: 1,
    rows: [
      '......oooo......',
      '....oohhhhoo....',
      '..oohHHhhsshoo..',
      '.ohHHhhsshhhhso.',
      '.ohHhsshhhhsshso',
      'ohhsshhhhsshhhso',
      'ohhhhhhsshhhhsso',
      'ohhhhsshhhhhsso.',
      '.ohsshhhhhhssso.',
      '..osssssssssso..',
      '...oooooooooo...',
    ],
  },
  cap: {
    y: 4,
    rows: [
      '....oooooooo....',
      '..oohHHHhhhhoo..',
      '.ohHHHhhhhhhhso.',
      '.ohhhhhhhhhhsso.',
      '.osssssssssssso.',
      '..ohhhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..oooooooooooo..',
    ],
  },
  slouch: {
    y: 3,
    rows: [
      '.....oooooo.....',
      '...oohhsshhoo...',
      '..ohHHhsshhhso..',
      '..ohHhhhhhhhso..',
      '..ohhhhhhhhhso..',
      '..osssssssssso..',
      'ohhhhhhhhhhhhhso',
      'osssssssssssssso',
      '.oooooooooooooo.',
    ],
  },
  hood: {
    y: 3,
    rows: [
      '.....oooooo.....',
      '...oohhhhhhoo...',
      '..ohHHHhhhhhho..',
      '..ohHHhhhhhhho..',
      '.ohhHhhhhhhhhso.',
      '.ohhhhhhhhhhsso.',
      '.ohhhhhhhhhhsso.',
      '.ohhhhhhhhhhsso.',
      '.ohooooooooooso.',
    ],
  },
};

function drawHead(g: Grid, hat: Hat, head: SpriteData, view: View): void {
  const shape = hat.shape;
  const bare = shape === 'bare';
  const right = view === 'side' ? 14 : 13;
  for (let y = 0; y <= 17; y++) {
    for (let x = 0; x < 16; x++) {
      const c = head[y]?.[x];
      if (!c) continue;
      // Under a hat only the face and the hair at its edge show.
      if (!bare && (y < 12 || x < 2 || x > right)) continue;
      // The lowest rows hold the neck, not the shoulders of the office shirt.
      if (y > 16 && (x < 4 || x > 11)) continue;
      g.set(x, y, c);
    }
  }
  if (shape === 'bare') return;

  if (hat.guard) {
    const { o, h, s } = ramp(hat.guard);
    if (view === 'back') {
      g.rect(2, 12, 13, 17, h);
      g.rect(3, 15, 12, 17, s);
      g.rect(2, 12, 2, 17, o);
      g.rect(13, 12, 13, 17, o);
    } else if (view === 'front') {
      g.rect(2, 12, 2, 17, o);
      g.rect(13, 12, 13, 17, o);
      g.rect(3, 12, 3, 17, h);
      g.rect(12, 12, 12, 17, s);
    } else {
      g.rect(2, 12, 7, 17, h);
      g.rect(2, 12, 2, 17, o);
      g.rect(7, 13, 7, 17, s);
    }
  }

  const crest = hat.crest;
  const cr = crest ? ramp(crest.color) : null;
  const { y, rows } = HAT_ROWS[shape];
  // Crests that rise from behind go under the helmet, badges over it.
  if (crest && cr) drawCrest(g, crest.kind, cr, y, view);
  g.art(0, y, rows, ramp(hat.color));
  if (crest?.kind === 'horsehair' && cr && view !== 'front') {
    // Seen from behind or the side the crest runs down the back.
    const x = view === 'back' ? 7 : 1;
    g.rect(x, view === 'back' ? 3 : 8, x + 1, 16, cr.h);
    g.rect(x + 1, view === 'back' ? 3 : 8, x + 1, 16, cr.s);
  }
  if (hat.badge && view !== 'back') {
    const bx = view === 'side' ? 11 : 7;
    if (shape === 'tall' || shape === 'shako') {
      g.rect(bx, 4, bx + 1, 6, hat.badge);
    } else if (shape === 'turban') {
      g.rect(bx, 5, bx + 1, 6, hat.badge);
    } else {
      g.rect(bx, 9, bx + 1, 10, hat.badge);
    }
  }
}

function drawCrest(
  g: Grid,
  kind: NonNullable<Hat['crest']>['kind'],
  c: Record<string, string>,
  hatTop: number,
  view: View,
): void {
  switch (kind) {
    case 'horsehair':
      if (view === 'side') {
        g.art(
          2,
          -2,
          ['....oooooo..', '..oohHHHhho.', '.ohhHHhhhhso', 'ohhhhhhhhhso', 'ohhsssssssso'],
          c,
        );
        g.rect(1, 3, 2, 9, c.h);
      } else {
        g.art(4, -2, ['..oooo..', '.ohHHso.', 'ohhHHhso', 'ohhHHhso', 'ohhHHhso', '.ohhhso.'], c);
      }
      break;
    case 'feathers':
      g.art(
        4,
        -4,
        ['...hH...', '.h.hH.h.', '.H.hs.H.', '.hshshs.', '.hshshs.', '..shsh..', '..oooo..'],
        c,
      );
      break;
    case 'plume':
      g.art(6, hatTop - 5, ['.hH.', 'ohHs', 'ohHs', 'ohHs', '.hs.'], c);
      break;
    case 'spike':
      g.art(6, hatTop - 3, ['.oo.', '.Hh.', 'ohhs'], c);
      break;
    case 'comb':
      if (view === 'side') g.art(3, hatTop - 2, ['..oooooo..', '.ohHHhhso.'], c);
      else g.art(6, hatTop - 2, ['.oo.', 'ohso'], c);
      break;
  }
}

// ── Body ────────────────────────────────────────────────────────

function drawLegs(g: Grid, look: WarriorLook, view: View, legs: Pose['legs'], mounted: boolean) {
  const { o, h, s } = ramp(look.legs);
  const boot = look.boots;
  // One row up into the coat, so a bobbing torso never parts from the legs.
  g.rect(5, 24, 10, 24, h);
  if (mounted) {
    // Astride: the thighs only, the horse hides the rest.
    if (view === 'side') {
      g.rect(5, 25, 10, 27, h);
      g.rect(7, 28, 9, 29, h);
      g.rect(7, 30, 10, 30, boot);
    } else {
      g.rect(3, 25, 12, 26, h);
      g.rect(3, 27, 4, 28, s);
      g.rect(11, 27, 12, 28, s);
    }
    return;
  }
  if (view === 'side') {
    if (legs === 0) {
      g.rect(5, 25, 10, 28, h);
      g.rect(5, 25, 5, 28, o);
      g.rect(10, 25, 10, 28, s);
      g.rect(6, 29, 10, 30, boot);
      return;
    }
    // Mid-stride: near and far leg swap shades between the two steps.
    const front = legs === 1 ? h : s;
    const back = legs === 1 ? s : h;
    g.rect(5, 25, 10, 26, h);
    g.rect(3, 27, 6, 28, back);
    g.rect(2, 28, 4, 29, boot);
    g.rect(9, 27, 12, 28, front);
    g.rect(10, 29, 13, 30, boot);
    return;
  }
  g.rect(4, 25, 11, 26, h);
  g.rect(4, 25, 4, 26, o);
  g.rect(11, 25, 11, 26, s);
  const leg = (x: number, up: boolean) => {
    const bottom = up ? 26 : 28;
    g.rect(x, 26, x + 2, bottom, h);
    g.rect(x + 2, 26, x + 2, bottom, s);
    g.rect(x, bottom + 1, x + 2, bottom + 2, boot);
  };
  leg(4, legs === -1);
  leg(9, legs === 1);
}

function drawTorso(g: Grid, look: WarriorLook, view: View, skin: string, raised: boolean): void {
  const t = ramp(look.torso);
  const a = ramp(look.sleeves);
  if (view === 'side') {
    g.rect(4, 18, 11, 24, t.o);
    g.rect(5, 18, 10, 24, t.h);
    g.rect(9, 19, 10, 21, t.H);
    g.rect(5, 19, 5, 24, t.s);
    g.rect(5, 23, 10, 23, look.belt);
    if (look.trim && look.trim.kind !== 'metal') g.line(6, 18, 10, 22, look.trim.color);
    return;
  }
  g.rect(4, 18, 11, 24, t.h);
  g.rect(4, 18, 4, 24, t.o);
  g.rect(11, 18, 11, 24, t.o);
  g.rect(10, 19, 10, 24, t.s);
  // Arms hang at the sides; the weapon arm lifts when striking.
  for (const [x, lift] of [
    [2, false],
    [12, raised],
  ] as const) {
    const dy = lift ? -2 : 0;
    g.rect(x, 19 + dy, x + 1, 21 + dy, a.h);
    g.rect(x === 2 ? 1 : 14, 20 + dy, x === 2 ? 1 : 14, 22 + dy, a.o);
    g.rect(x, 22 + dy, x + 1, 23 + dy, skin);
  }
  g.rect(3, 18, 3, 18, a.h);
  g.rect(12, 18, 12, 18, a.h);
  if (look.trim) {
    const c = look.trim.color;
    if (look.trim.kind === 'metal') {
      g.rect(6, 19, 8, 20, shade(c, 1.25));
      g.rect(5, 22, 10, 22, shade(c, 0.7));
    } else if (look.trim.kind === 'crossbelts') {
      g.line(5, 18, 10, 23, c);
      g.line(10, 18, 5, 23, c);
    } else if (view === 'front') {
      if (look.trim.kind === 'cross') g.rect(5, 20, 10, 20, c);
      g.rect(7, 18, 8, 22, c);
    }
  }
  g.rect(5, 23, 10, 23, look.belt);
}

// ── Shield ──────────────────────────────────────────────────────

const SHIELD_ROWS: Record<Shield['shape'], string[]> = {
  round: [
    '..oooo..',
    '.orrrro.',
    'orccccro',
    'orcccCro',
    'orcccCro',
    'orccccro',
    '.orrrro.',
    '..oooo..',
  ],
  oval: [
    '..oooo..',
    '.orrrro.',
    'orccccro',
    'orccccro',
    'orcccCro',
    'orcccCro',
    'orcccCro',
    'orccccro',
    'orccccro',
    '.orrrro.',
    '..oooo..',
  ],
  kite: [
    '..oooo..',
    '.orrrro.',
    'orccccro',
    'orcccCro',
    'orcccCro',
    'orccccro',
    '.orccro.',
    '.orccro.',
    '..orro..',
    '..orro..',
    '...oo...',
  ],
  heater: [
    'oooooooo',
    'orrrrrro',
    'orccccro',
    'orcccCro',
    'orcccCro',
    '.orccro.',
    '.orccro.',
    '..orro..',
    '...oo...',
  ],
};

function drawShield(g: Grid, sh: Shield, view: View): void {
  const rows = SHIELD_ROWS[sh.shape];
  const pal = {
    o: shade(sh.rim, 0.45),
    r: sh.rim,
    c: sh.color,
    C: shade(sh.color, 0.8),
  };
  const y = sh.shape === 'round' ? 18 : 17;
  if (view === 'back') {
    // From behind: the bare boards.
    g.art(9, y, rows, { o: WOOD_DARK, r: WOOD_DARK, c: WOOD, C: WOOD });
    return;
  }
  // From the side it is foreshortened to every other column.
  const art = view === 'side' ? rows.map((r) => r[0] + r[1] + r[3] + r[5] + r[7]) : rows;
  const x = view === 'side' ? 11 : -2;
  g.art(x, y, art, pal);
  if (view === 'side') return;
  const cy = y + Math.floor((rows.length - 1) / 2) - (sh.shape === 'kite' ? 1 : 0);
  const e = sh.emblemColor;
  if (sh.emblem === 'boss') g.rect(x + 3, cy, x + 4, cy + 1, e);
  else if (sh.emblem === 'cross') {
    g.rect(x + 3, y + 2, x + 4, y + rows.length - 3, e);
    g.rect(x + 2, cy, x + 5, cy, e);
  } else if (sh.emblem === 'ring') {
    g.rect(x + 2, cy - 1, x + 5, cy + 1, e);
    g.rect(x + 3, cy, x + 4, cy, sh.color);
  }
}

// ── Weapons ─────────────────────────────────────────────────────

/** A straight weapon from its butt to its tip, by weapon. */
function drawShaft(
  g: Grid,
  w: WarriorWeapon,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): void {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  const at = (i: number): [number, number] => [
    Math.round(x0 + ((x1 - x0) * i) / n),
    Math.round(y0 + ((y1 - y0) * i) / n),
  ];
  const upright = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  const thick = (i: number, c: string) => {
    const [x, y] = at(i);
    if (upright) g.set(x + 1, y, c);
    else g.set(x, y + 1, c);
  };
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i);
    switch (w) {
      case 'musket':
      case 'rifle': {
        const bayonet = i > n - 4;
        g.set(x, y, bayonet ? STEEL_LIGHT : i < n * 0.6 ? WOOD : GUNMETAL);
        if (i < n * 0.6) thick(i, i < 4 ? WOOD_DARK : GUNMETAL);
        break;
      }
      case 'sword':
      case 'sabre':
        g.set(x, y, i === 0 ? WOOD_DARK : i === 1 ? BRASS : STEEL_LIGHT);
        if (i > 1) thick(i, STEEL_DARK);
        if (i === 1) {
          thick(i, BRASS);
          if (upright) g.set(x - 1, y, BRASS);
          else g.set(x, y - 1, BRASS);
        }
        break;
      default: {
        const head = w === 'axe' ? 0 : 2;
        g.set(x, y, i > n - head ? STEEL_LIGHT : WOOD);
        if (i === n - head && head) thick(i, STEEL);
      }
    }
  }
  if (w === 'axe') {
    const [x, y] = at(n - 1);
    if (upright) g.art(x + 1, y - 1, ['hH.', 'hHH', 'hHH', 'hH.'], { h: STEEL, H: STEEL_LIGHT });
    else g.art(x - 1, y + 1, ['hhhh', '.HH.'], { h: STEEL, H: STEEL_LIGHT });
  }
}

const REACH: Partial<Record<WarriorWeapon, number>> = {
  pike: 36,
  spear: 28,
  javelin: 18,
  axe: 18,
  sword: 13,
  sabre: 12,
  musket: 24,
  rifle: 21,
};

function drawBow(g: Grid, x: number, view: View, drawn: boolean, cross: boolean): void {
  if (cross) {
    if (view === 'side') {
      g.rect(8, 20, 17, 20, WOOD);
      g.line(16, 17, 16, 23, STEEL_DARK);
      if (!drawn) g.rect(12, 19, 18, 19, STRING);
    } else {
      g.rect(5, 21, 13, 21, WOOD_DARK);
      g.rect(9, 19, 9, 25, WOOD);
    }
    return;
  }
  for (let i = 0; i <= 18; i++) {
    const y = 11 + i;
    const bend = Math.min(3, Math.ceil(Math.min(i, 18 - i) / 2));
    g.set(x + bend, y, i > 5 && i < 13 ? WOOD_DARK : WOOD);
    // The string: straight at rest, pulled to the cheek when drawn.
    const pull = drawn && view === 'side' ? Math.round((9 - Math.abs(i - 9)) * 0.55) : 0;
    g.set(x - pull, y, STRING);
  }
  if (view === 'side') g.rect(x - (drawn ? 5 : 0), 20, x + 5, 20, drawn ? WOOD : '');
}

function drawWeapon(g: Grid, w: WarriorWeapon, view: View, strike: Pose['strike']): void {
  if (w === 'none') return;
  if (w === 'bow' || w === 'crossbow') {
    const x = view === 'side' ? 13 : view === 'front' ? 14 : -2;
    drawBow(g, x, view, strike === 0, w === 'crossbow');
    return;
  }
  if (w === 'sling') {
    if (strike === null) g.line(14, 22, 14, 27, STRING);
    else g.line(14, 18, strike === 0 ? 10 : 18, strike === 0 ? 9 : 11, STRING);
    return;
  }
  const len = REACH[w] ?? 14;
  const blade = w === 'sword' || w === 'sabre' || w === 'axe';
  const gun = w === 'musket' || w === 'rifle';
  if (view === 'side') {
    if (strike === null) {
      if (blade) drawShaft(g, w, 10, 23, 12, 23 - len + 1);
      else
        drawShaft(
          g,
          w,
          11,
          Math.min(30, 12 + Math.round(len / 2)),
          gun ? 8 : 11,
          Math.max(-7, 12 - Math.round(len / 2)),
        );
    } else if (blade) {
      if (strike === 0) drawShaft(g, w, 10, 18, 7, 18 - len);
      else drawShaft(g, w, 12, 20, 12 + len - 1, 21);
    } else {
      const x0 = gun ? 5 : strike === 0 ? -9 : -4;
      drawShaft(g, w, x0, 20, Math.min(25, x0 + len), 20);
      if (gun && strike === 1) g.rect(25, 19, 25, 21, STRING);
    }
    return;
  }
  // Front and back: the weapon hand is on the other side when seen from behind.
  const x = view === 'front' ? 14 : 0;
  if (strike === null) {
    if (blade) drawShaft(g, w, x, 24, x, 24 - len);
    else {
      const top = Math.max(-7, 30 - len);
      drawShaft(g, w, x, Math.min(30, top + len), x, top);
    }
  } else if (blade) {
    if (strike === 0) drawShaft(g, w, x, 20, x, 20 - len);
    else if (view === 'front') drawShaft(g, w, 14, 21, 14 - Math.round(len * 0.8), 21 + 6);
    else drawShaft(g, w, 1, 19, 1 + Math.round(len * 0.5), 19 - len);
  } else if (gun) {
    // At the shoulder, levelled towards (or away from) the viewer.
    if (view === 'front') drawShaft(g, w, 12, 17, 6 + strike, 28);
    else drawShaft(g, w, 1, 22, 5, 6 - strike);
  } else {
    const tip = view === 'front' ? 30 : -4;
    const shift = strike === 0 ? 4 : 0;
    drawShaft(
      g,
      w,
      x,
      view === 'front' ? 4 - shift : 24 + shift,
      x - (view === 'front' ? 3 : -3),
      view === 'front' ? tip - shift : tip + shift,
    );
  }
}

// ── Composition ─────────────────────────────────────────────────

function drawWarrior(
  look: WarriorLook,
  palette: number,
  heads: Record<View, SpriteData>,
  view: View,
  pose: Pose,
  mounted: boolean,
): SpriteData {
  const g = new Grid();
  const skin = SKIN[palette % SKIN.length];
  const bob = mounted ? 0 : pose.legs !== 0 || pose.strike === 1 ? -1 : 0;
  const behind = view === 'back';
  drawLegs(g, look, view, pose.legs, mounted);
  g.offset(bob);
  if (behind) {
    drawWeapon(g, look.weapon, view, pose.strike);
    if (look.shield) drawShield(g, look.shield, view);
  }
  if (look.cape && !behind) {
    const c = ramp(look.cape);
    if (view === 'side') g.rect(2, 18, 5, 27, c.h);
    else g.rect(2, 18, 13, 26, c.s);
  }
  if (view === 'side' && look.shield) drawShield(g, look.shield, view);
  drawTorso(g, look, view, skin, pose.strike !== null && view !== 'side');
  if (look.cape && behind) {
    const c = ramp(look.cape);
    g.rect(3, 18, 12, 27, c.h);
    g.rect(3, 18, 3, 27, c.o);
    g.rect(12, 18, 12, 27, c.s);
    g.rect(7, 20, 7, 27, c.s);
  }
  drawHead(g, look.hat, heads[view], view);
  if (!behind) {
    drawWeapon(g, look.weapon, view, pose.strike);
    if (view === 'front' && look.shield) drawShield(g, look.shield, view);
  }
  if (view === 'side') {
    // The near arm, over torso and weapon.
    const a = ramp(look.sleeves);
    if (pose.strike === null) {
      const swing = pose.legs * 1;
      g.rect(6 + swing, 19, 8 + swing, 21, a.h);
      g.rect(6 + swing, 19, 6 + swing, 21, a.s);
      g.rect(8 + swing, 22, 9 + swing, 23, skin);
    } else {
      const reach = pose.strike;
      g.rect(7, 19, 10 + reach, 20, a.h);
      g.rect(7, 21, 10 + reach, 21, a.s);
      g.rect(11 + reach, 19, 12 + reach, 21, skin);
    }
  }
  return g.px;
}

const cache = new WeakMap<WarriorLook, Map<string, WarriorSprites & { head: SpriteData }>>();

/** Looks are shared objects (warriorLooks.ts), so each is drawn once per face. */
export function getWarriorSprites(
  look: WarriorLook,
  palette: number,
  mounted = false,
): WarriorSprites {
  const base = getCharacterSprites(palette);
  const head = base.walk[Direction.DOWN][1];
  let drawn = cache.get(look);
  if (!drawn) cache.set(look, (drawn = new Map()));
  const key = `${palette}:${mounted}`;
  const hit = drawn.get(key);
  // The heads come from reloadable sprites: redraw when they changed.
  if (hit && hit.head === head) return hit;
  const heads: Record<View, SpriteData> = {
    front: head,
    back: base.walk[Direction.UP][1],
    side: base.walk[Direction.RIGHT][1],
  };
  const frames = (view: View, poses: Pose[]) =>
    poses.map((p) => drawWarrior(look, palette, heads, view, p, mounted));
  const stand: Pose = { legs: 0, strike: null };
  const march: Pose[] = [{ legs: -1, strike: null }, stand, { legs: 1, strike: null }, stand];
  const strikes: Pose[] = [
    { legs: 0, strike: 0 },
    { legs: 0, strike: 1 },
  ];
  const all = (poses: Pose[]): Facing4 => {
    const side = frames('side', poses);
    return {
      [Direction.DOWN]: frames('front', poses),
      [Direction.UP]: frames('back', poses),
      [Direction.RIGHT]: side,
      [Direction.LEFT]: side.map(flipSpriteHorizontal),
    } as Facing4;
  };
  const sprites = { walk: all(march), fight: all(strikes), head };
  drawn.set(key, sprites);
  return sprites;
}

/**
 * Who wears what: picks a WarriorLook for a unit from its side's flag, the
 * battle's year, its type and — where one side fields several peoples — its
 * name ("Janissaries", "Russian 1st Army"). Pictures at 16 px, so each look
 * keeps only what tells an army apart at a glance.
 */
import type { UnitType } from '../../battle/battleTypes.js';
import type { Hat, Shield, WarriorLook, WarriorWeapon } from './warriorSprites.js';

const BRONZE = '#c98f35';
const GOLD = '#e0b040';
const STEEL = '#a9b2be';
const IRON = '#7d8590';
const MAIL = '#8d96a3';
const LEATHER = '#6b4423';
const BOOT = '#3b2a1c';
const BLACK = '#2a2a32';
const LINEN = '#e8dfc8';
const WHITE = '#f2eddf';
const RED = '#b3322a';
const KHAKI = '#a08a5a';
const OLIVE = '#6b7044';
const FELDGRAU = '#6c7566';

const hat = (shape: Hat['shape'], color: string, more: Partial<Hat> = {}): Hat => ({
  shape,
  color,
  ...more,
});
const shield = (
  shape: Shield['shape'],
  color: string,
  rim: string,
  emblem: Shield['emblem'],
  emblemColor: string,
): Shield => ({ shape, color, rim, emblem, emblemColor });

function look(h: Hat, coat: string, weapon: WarriorWeapon, more: Partial<WarriorLook> = {}) {
  return {
    hat: h,
    torso: coat,
    sleeves: coat,
    legs: coat,
    boots: BOOT,
    belt: LEATHER,
    weapon,
    ...more,
  } satisfies WarriorLook;
}

/** An army before uniforms: a few archetypes the unit types map onto. */
interface Army {
  foot: WarriorLook;
  heavy: WarriorLook;
  light: WarriorLook;
  bow: WarriorLook;
  horse: WarriorLook;
  knight: WarriorLook;
  horseBow: WarriorLook;
  /** Gunners, engineers, mahouts, crews. */
  crew: WarriorLook;
  leader: WarriorLook;
  /** Units named after a people or a guard; first match wins. */
  named?: Array<[RegExp, WarriorLook]>;
}

function army(a: Partial<Army> & Pick<Army, 'foot' | 'heavy' | 'light'>): Army {
  const horse = a.horse ?? { ...a.foot, weapon: 'spear' };
  const knight = a.knight ?? { ...a.heavy, weapon: 'spear' };
  return {
    bow: { ...a.light, weapon: 'bow', shield: undefined },
    horse,
    knight,
    horseBow: { ...horse, weapon: 'bow', shield: undefined },
    crew: { ...a.light, weapon: 'none', shield: undefined },
    leader: { ...a.heavy, weapon: 'sword', shield: undefined, cape: RED },
    ...a,
  };
}

function byType(a: Army, type: UnitType): WarriorLook {
  switch (type) {
    case 'heavy_infantry':
      return a.heavy;
    case 'light_infantry':
      return a.light;
    case 'archers':
      return a.bow;
    case 'cavalry':
      return a.horse;
    case 'heavy_cavalry':
      return a.knight;
    case 'horse_archers':
      return a.horseBow;
    case 'chariots':
      return { ...a.horse, weapon: 'spear' };
    case 'elephants':
      return { ...a.crew, weapon: 'spear' };
    case 'artillery':
    case 'siege':
    case 'ships':
    case 'aircraft':
    case 'armor':
      return a.crew;
    case 'command':
      return a.leader;
    default:
      return a.foot;
  }
}

// ── Antiquity ───────────────────────────────────────────────────

function hoplite(crest: string, tunic: string, face: string, mark: string): WarriorLook {
  return look(
    hat('dome', BRONZE, { crest: { kind: 'horsehair', color: crest }, guard: BRONZE }),
    BRONZE,
    'spear',
    {
      sleeves: tunic,
      legs: tunic,
      trim: { kind: 'metal', color: BRONZE },
      shield: shield('round', face, BRONZE, 'ring', mark),
    },
  );
}

const greek = (crest: string, tunic: string, face: string, mark: string): Army => {
  const heavy = hoplite(crest, tunic, face, mark);
  return army({
    heavy,
    foot: { ...heavy, hat: hat('dome', BRONZE), torso: LINEN, trim: undefined },
    light: look(hat('slouch', '#b89a63'), tunic, 'javelin'),
    horse: look(hat('wide', BRONZE), tunic, 'javelin', { cape: crest }),
    leader: { ...heavy, shield: undefined, weapon: 'sword', cape: crest },
  });
};
const ATHENS = greek('#2e64c8', WHITE, '#2e64c8', WHITE);
const SPARTA: Army = {
  ...greek('#b3322a', '#b3322a', '#b3322a', GOLD),
  named: [
    [/thespian/i, hoplite('#2b2b33', LINEN, '#2b2b33', GOLD)],
    [/theban/i, hoplite(WHITE, '#3d6a99', WHITE, '#3d6a99')],
    [/peloponnesian/i, hoplite('#2e64c8', '#d8cdb0', '#3d6a99', WHITE)],
  ],
};
const GREEK_MERCENARY = hoplite('#4a4a56', '#8a5a33', '#8a5a33', LINEN);

const COMPANION = look(
  hat('wide', BRONZE, { crest: { kind: 'horsehair', color: WHITE } }),
  BRONZE,
  'pike',
  { sleeves: '#7d3a9c', legs: LINEN, trim: { kind: 'metal', color: BRONZE }, cape: '#7d3a9c' },
);
const MACEDON = army({
  heavy: look(
    hat('cone', BRONZE, { guard: BRONZE, crest: { kind: 'spike', color: '#7d3a9c' } }),
    LINEN,
    'pike',
    { sleeves: '#7d3a9c', legs: '#7d3a9c', shield: shield('round', BRONZE, GOLD, 'boss', WHITE) },
  ),
  foot: look(hat('dome', BRONZE), LINEN, 'spear', {
    legs: '#7d3a9c',
    shield: shield('round', '#7d3a9c', BRONZE, 'boss', GOLD),
  }),
  light: look(hat('hood', '#8a6a43'), LINEN, 'javelin', { legs: '#8a5a33' }),
  horse: look(hat('wide', BRONZE), LINEN, 'spear', { legs: '#7d3a9c', cape: '#8a6a43' }),
  knight: COMPANION,
  leader: { ...COMPANION, weapon: 'sword' },
  named: [[/hypaspist/i, hoplite('#7d3a9c', '#7d3a9c', '#7d3a9c', GOLD)]],
});

const IMMORTAL = look(hat('hood', '#d8a03a', { guard: '#d8a03a' }), '#7d3a9c', 'spear', {
  sleeves: '#d8a03a',
  legs: '#d8a03a',
  trim: { kind: 'stripe', color: GOLD },
  shield: shield('oval', '#c9a566', '#8a5a33', 'boss', GOLD),
});
const PERSIA = army({
  heavy: IMMORTAL,
  foot: look(hat('hood', '#c9b48a', { guard: '#c9b48a' }), '#b3322a', 'spear', {
    legs: '#3d6a99',
    shield: shield('oval', '#c9a566', '#8a5a33', 'plain', GOLD),
  }),
  light: look(hat('turban', '#d8cdb0'), '#a8743f', 'javelin', { legs: '#8a8a5a' }),
  bow: look(hat('hood', '#c9b48a', { guard: '#c9b48a' }), '#c2772e', 'bow', { legs: '#3d6a99' }),
  horse: look(hat('hood', '#b3322a', { guard: '#b3322a' }), '#3d7a6a', 'javelin', {
    legs: '#d8a03a',
  }),
  knight: look(hat('cone', BRONZE, { guard: MAIL }), '#8d8a7a', 'spear', {
    sleeves: '#7d3a9c',
    legs: '#b3322a',
    trim: { kind: 'metal', color: GOLD },
  }),
  leader: look(hat('tall', GOLD, { badge: RED }), '#7d3a9c', 'sword', {
    cape: '#b3322a',
    trim: { kind: 'stripe', color: GOLD },
  }),
  named: [[/greek mercenary/i, GREEK_MERCENARY]],
});

const LEGIONARY = look(
  hat('dome', GOLD, { crest: { kind: 'feathers', color: '#c9302a' }, guard: BRONZE }),
  MAIL,
  'sword',
  {
    sleeves: '#a52a24',
    legs: '#a52a24',
    trim: { kind: 'metal', color: MAIL },
    shield: shield('oval', '#b3261e', GOLD, 'boss', GOLD),
  },
);
const ROME = army({
  heavy: LEGIONARY,
  foot: { ...LEGIONARY, hat: hat('dome', BRONZE), torso: LINEN, trim: undefined, weapon: 'spear' },
  light: look(hat('hood', '#8a8078', { guard: '#8a8078' }), LINEN, 'javelin', {
    shield: shield('round', '#b3261e', LEATHER, 'boss', GOLD),
  }),
  horse: look(hat('dome', BRONZE), LINEN, 'spear', {
    legs: '#a52a24',
    shield: shield('round', '#b3261e', GOLD, 'boss', GOLD),
  }),
  knight: look(
    hat('dome', GOLD, { crest: { kind: 'horsehair', color: '#c9302a' } }),
    MAIL,
    'spear',
    { legs: LINEN, sleeves: '#a52a24', shield: shield('round', '#b3261e', GOLD, 'boss', GOLD) },
  ),
});
const CARTHAGE = army({
  heavy: look(hat('cone', BRONZE, { guard: BRONZE }), LINEN, 'spear', {
    sleeves: '#6a2c91',
    legs: '#6a2c91',
    shield: shield('round', '#6a2c91', BRONZE, 'ring', GOLD),
  }),
  foot: look(hat('dome', BRONZE), '#4f7a45', 'sword', {
    legs: '#a8743f',
    shield: shield('oval', '#4f7a45', LEATHER, 'boss', STEEL),
  }),
  light: look(hat('bare', LINEN), LINEN, 'sling'),
  knight: look(hat('dome', BRONZE), MAIL, 'spear', {
    legs: '#a8743f',
    shield: shield('round', '#4f7a45', LEATHER, 'boss', STEEL),
  }),
  named: [
    [
      /gallic infantry/i,
      look(hat('dome', BRONZE), '#d8a884', 'sword', {
        legs: '#4f7a45',
        shield: shield('oval', '#4f7a45', LEATHER, 'boss', STEEL),
      }),
    ],
    [
      /iberian infantry/i,
      look(hat('hood', '#8a5a33'), WHITE, 'sword', {
        trim: { kind: 'stripe', color: '#8a1f3a' },
        shield: shield('oval', '#8a1f3a', LEATHER, 'boss', STEEL),
      }),
    ],
    [
      /numidian/i,
      look(hat('bare', LINEN), LINEN, 'javelin', {
        shield: shield('round', '#b89a63', LEATHER, 'plain', LEATHER),
      }),
    ],
  ],
});

// ── Middle Ages ─────────────────────────────────────────────────

const HOUSECARL = look(hat('cone', STEEL, { guard: MAIL }), MAIL, 'axe', {
  legs: '#6b4a3a',
  trim: { kind: 'metal', color: MAIL },
  shield: shield('round', '#c0392b', GOLD, 'boss', STEEL),
});
const WESSEX = army({
  heavy: HOUSECARL,
  foot: look(hat('cone', IRON), '#a8623a', 'spear', {
    legs: '#6b5a3a',
    shield: shield('round', '#d8a03a', LEATHER, 'boss', STEEL),
  }),
  light: look(hat('hood', '#6b7044'), '#8a7a4a', 'javelin'),
});
const NORMAN_KNIGHT = look(hat('cone', STEEL, { guard: MAIL }), MAIL, 'spear', {
  legs: '#4a5a8a',
  trim: { kind: 'metal', color: MAIL },
  shield: shield('kite', '#2e64c8', WHITE, 'cross', GOLD),
});
const NORMANDY = army({
  heavy: { ...NORMAN_KNIGHT, weapon: 'sword' },
  knight: NORMAN_KNIGHT,
  foot: { ...NORMAN_KNIGHT, torso: '#4a5a8a', sleeves: '#4a5a8a', trim: undefined },
  light: look(hat('hood', '#8a5a33'), '#3d6a99', 'javelin'),
});

const STEPPE_RIDER = (coat: string, trimColor: string, cap: string): WarriorLook =>
  look(
    hat('cone', cap, { guard: LEATHER, crest: { kind: 'spike', color: trimColor } }),
    coat,
    'bow',
    {
      legs: '#5a4632',
      trim: { kind: 'stripe', color: trimColor },
    },
  );
const SELJUK = army({
  heavy: look(hat('cone', STEEL, { guard: MAIL }), MAIL, 'sabre', {
    legs: '#1f7d5e',
    shield: shield('round', '#1f9d6e', GOLD, 'boss', GOLD),
  }),
  foot: look(hat('turban', WHITE), '#1f9d6e', 'spear'),
  light: look(hat('turban', '#d8cdb0'), '#8a6a43', 'spear', {
    shield: shield('round', '#1f9d6e', LEATHER, 'boss', GOLD),
  }),
  horseBow: STEPPE_RIDER('#1f9d6e', GOLD, '#8a5a33'),
});
const TIMURID = army({
  heavy: look(
    hat('cone', STEEL, { guard: MAIL, crest: { kind: 'plume', color: '#2a9d8f' } }),
    '#6f7a86',
    'sabre',
    {
      sleeves: '#2a9d8f',
      legs: '#2a6d6f',
      trim: { kind: 'metal', color: STEEL },
      shield: shield('round', '#2a9d8f', GOLD, 'boss', RED),
    },
  ),
  foot: look(hat('cone', STEEL), '#2a9d8f', 'spear'),
  light: look(hat('turban', LINEN), '#2a9d8f', 'javelin'),
  horseBow: STEPPE_RIDER('#2a9d8f', RED, '#8a5a33'),
  leader: look(hat('cone', GOLD, { crest: { kind: 'plume', color: RED } }), '#2a9d8f', 'sabre', {
    cape: RED,
  }),
});

const VARANGIAN = look(hat('cone', STEEL, { guard: MAIL }), MAIL, 'axe', {
  legs: '#a52a24',
  cape: '#a52a24',
  shield: shield('round', '#a52a24', GOLD, 'cross', GOLD),
});
const byzantine = (purple: string): Army =>
  army({
    heavy: look(hat('dome', STEEL, { guard: MAIL }), '#a88a4a', 'spear', {
      sleeves: purple,
      legs: purple,
      trim: { kind: 'metal', color: GOLD },
      shield: shield('kite', purple, GOLD, 'cross', GOLD),
    }),
    foot: look(hat('wide', IRON), purple, 'spear', {
      legs: LINEN,
      shield: shield('kite', purple, GOLD, 'cross', WHITE),
    }),
    light: look(hat('hood', '#8a8078'), purple, 'javelin'),
    leader: look(hat('dome', GOLD, { badge: RED }), purple, 'sword', { cape: '#8a1f3a' }),
    named: [
      [/varangian/i, VARANGIAN],
      [
        /genoese|venetian|minotto|contarini/i,
        look(hat('wide', STEEL), STEEL, 'pike', {
          sleeves: RED,
          legs: WHITE,
          trim: { kind: 'cross', color: RED },
        }),
      ],
    ],
  });

const manAtArms = (surcoat: string, mark: string): WarriorLook =>
  look(hat('dome', STEEL, { guard: STEEL }), surcoat, 'sword', {
    sleeves: STEEL,
    legs: IRON,
    boots: IRON,
    trim: { kind: 'cross', color: mark },
    shield: shield('heater', surcoat, mark, 'cross', mark),
  });
const ENGLAND = army({
  heavy: { ...manAtArms('#c0392b', GOLD), shield: undefined },
  foot: look(hat('wide', STEEL), WHITE, 'spear', {
    legs: '#6b4a3a',
    trim: { kind: 'cross', color: '#c9302a' },
  }),
  light: look(hat('hood', '#4f7a35'), WHITE, 'spear', {
    legs: '#4f7a35',
    trim: { kind: 'cross', color: '#c9302a' },
  }),
  bow: look(hat('hood', '#4f7a35'), WHITE, 'bow', {
    legs: '#4f7a35',
    trim: { kind: 'cross', color: '#c9302a' },
  }),
});
const FRENCH_KNIGHT = manAtArms('#2e4fa8', GOLD);
const FRANCE_MEDIEVAL = army({
  heavy: FRENCH_KNIGHT,
  knight: {
    ...FRENCH_KNIGHT,
    hat: { ...FRENCH_KNIGHT.hat, crest: { kind: 'plume', color: '#2e64c8' } },
    weapon: 'pike',
  },
  foot: look(hat('wide', STEEL), '#2e4fa8', 'spear'),
  light: look(hat('hood', '#8a5a33'), '#2e4fa8', 'spear'),
  bow: look(hat('wide', IRON), '#2e4fa8', 'crossbow', { legs: '#8a8078' }),
});

const JANISSARY = look(hat('tall', WHITE, { badge: GOLD }), '#b3261e', 'sabre', {
  legs: '#2e64c8',
  belt: GOLD,
  trim: { kind: 'stripe', color: GOLD },
  shield: shield('round', '#2f7a4a', GOLD, 'ring', WHITE),
});
const OTTOMAN = army({
  heavy: JANISSARY,
  foot: look(hat('turban', WHITE, { badge: RED }), '#2f7a4a', 'spear', {
    legs: '#b3322a',
    belt: GOLD,
    shield: shield('round', '#b3322a', GOLD, 'boss', GOLD),
  }),
  light: look(hat('hood', '#b3322a'), '#a8743f', 'spear', {
    legs: LINEN,
    shield: shield('round', '#8a5a33', LEATHER, 'boss', STEEL),
  }),
  horse: look(hat('turban', WHITE, { badge: GOLD }), '#b3322a', 'spear', {
    legs: '#2e64c8',
    shield: shield('round', '#2f7a4a', GOLD, 'boss', GOLD),
  }),
  knight: look(
    hat('cone', STEEL, { guard: MAIL, crest: { kind: 'plume', color: RED } }),
    MAIL,
    'sabre',
    { legs: '#b3322a', shield: shield('round', '#b3322a', GOLD, 'boss', GOLD) },
  ),
  horseBow: STEPPE_RIDER('#a8623a', GOLD, '#5a4632'),
  leader: look(hat('turban', WHITE, { badge: RED }), '#b3322a', 'sabre', { cape: '#2f7a4a' }),
  named: [
    [/janissar/i, JANISSARY],
    [/serbian/i, { ...manAtArms('#8a1f3a', WHITE), weapon: 'pike' }],
  ],
});
const HOLY_LEAGUE = army({
  heavy: look(hat('wide', STEEL, { crest: { kind: 'comb', color: STEEL } }), STEEL, 'pike', {
    sleeves: '#a8323a',
    legs: '#a8323a',
    trim: { kind: 'metal', color: STEEL },
  }),
  foot: look(hat('wide', STEEL, { crest: { kind: 'comb', color: STEEL } }), '#a8323a', 'pike', {
    legs: GOLD,
    trim: { kind: 'cross', color: WHITE },
  }),
  light: look(hat('slouch', '#5a4632'), '#a8323a', 'musket', { legs: GOLD }),
});

/** An army whose flag has no wardrobe yet: kettle hats in the side's colour. */
const plainArmies = new Map<string, Army>();
function plainArmy(color: string): Army {
  let a = plainArmies.get(color);
  if (!a) {
    const sh = shield('round', color, LEATHER, 'boss', STEEL);
    a = army({
      heavy: look(hat('dome', STEEL, { guard: MAIL }), MAIL, 'sword', { legs: color, shield: sh }),
      foot: look(hat('wide', IRON), color, 'spear', { legs: LEATHER, shield: sh }),
      light: look(hat('hood', LEATHER), color, 'javelin'),
    });
    plainArmies.set(color, a);
  }
  return a;
}

// ── Muskets ─────────────────────────────────────────────────────

const lineman = (coat: string, legs: string, h: Hat): WarriorLook =>
  look(h, coat, 'musket', { legs, boots: BLACK, trim: { kind: 'crossbelts', color: WHITE } });
const FRENCH_SHAKO = hat('shako', BLACK, { badge: GOLD, crest: { kind: 'plume', color: RED } });
const NAPOLEONIC_FRANCE = army({
  foot: lineman('#2c4a9e', WHITE, FRENCH_SHAKO),
  heavy: lineman(
    '#2c4a9e',
    WHITE,
    hat('tall', '#4a3428', { badge: GOLD, crest: { kind: 'plume', color: RED } }),
  ),
  light: lineman('#2c4a9e', '#2c4a9e', FRENCH_SHAKO),
  knight: look(
    hat('dome', STEEL, { crest: { kind: 'horsehair', color: BLACK }, badge: GOLD }),
    STEEL,
    'sabre',
    { sleeves: '#2c4a9e', legs: WHITE, boots: BLACK, trim: { kind: 'metal', color: STEEL } },
  ),
  crew: { ...lineman('#2c4a9e', '#2c4a9e', FRENCH_SHAKO), weapon: 'none' },
});
const BRITISH_SHAKO = hat('shako', BLACK, { badge: GOLD, crest: { kind: 'plume', color: WHITE } });
const PRUSSIAN = lineman('#28345c', '#7d8590', hat('shako', BLACK, { badge: WHITE }));
const COALITION = army({
  foot: lineman('#c0302a', '#8d9099', BRITISH_SHAKO),
  heavy: lineman('#c0302a', WHITE, BRITISH_SHAKO),
  light: { ...lineman('#3a5c38', '#3a5c38', hat('shako', BLACK)), weapon: 'rifle' },
  knight: look(
    hat('dome', GOLD, { crest: { kind: 'horsehair', color: BLACK } }),
    '#c0302a',
    'sabre',
    { legs: '#8d9099', boots: BLACK, trim: { kind: 'crossbelts', color: WHITE } },
  ),
  crew: { ...lineman('#28345c', '#8d9099', BRITISH_SHAKO), weapon: 'none' },
  named: [[/pruss/i, PRUSSIAN]],
});

// ── Rifles ──────────────────────────────────────────────────────

const soldier = (h: Hat, coat: string, more: Partial<WarriorLook> = {}): WarriorLook =>
  look(h, coat, 'rifle', { boots: BLACK, ...more });

const AMERICAN = {
  name: /american|\bUS\b|marine division|amphibious corps/i,
  ww1: soldier(hat('wide', '#6b6a45'), '#7d7448'),
  ww2: soldier(hat('dome', '#5f6a3f'), '#7d7c52'),
};
const BRITISH = {
  name: /british|western desert|frontier force|mediterranean exped|malaya|burma corps|RAF\b/i,
  ww1: soldier(hat('wide', '#8a7d4a'), KHAKI),
  ww2: soldier(hat('wide', '#7d7a4a'), '#9a8458'),
};
const SOVIET = {
  name: /russian|soviet|guards army|don front|voronezh|stalingrad front|\d+(st|nd|rd|th) army \((chuikov|shumilov)/i,
  ww1: soldier(hat('cap', '#8a8558'), '#9a9464'),
  ww2: soldier(hat('dome', '#5c6a3a', { badge: '#d23b32' }), '#9a8a58'),
};

/**
 * The world wars, by nation. A unit's name can list several ("British, ANZAC &
 * French"): the one named first dresses it. Each has one
 * uniform per war.
 */
const NATIONS: Array<{ name: RegExp; ww1: WarriorLook; ww2: WarriorLook }> = [
  {
    name: /\bstorm armies\b/i,
    ww1: soldier(hat('dome', '#5c6658', { guard: '#5c6658' }), FELDGRAU),
    ww2: soldier(hat('dome', '#5c6658', { guard: '#5c6658' }), FELDGRAU),
  },
  {
    name: /french|france\b|joffre|orient\b/i,
    ww1: soldier(hat('dome', '#7f97b5', { crest: { kind: 'comb', color: '#7f97b5' } }), '#8fa6c2'),
    ww2: soldier(hat('dome', '#7a7650', { crest: { kind: 'comb', color: '#7a7650' } }), KHAKI),
  },
  {
    name: /anzac|australian|light horse/i,
    ww1: soldier(hat('slouch', '#a89060'), KHAKI),
    ww2: soldier(hat('slouch', '#a89060'), OLIVE),
  },
  {
    name: /\bindian\b|tigris/i,
    ww1: soldier(hat('turban', '#c2a878'), KHAKI),
    ww2: soldier(hat('turban', '#8a8458'), OLIVE),
  },
  AMERICAN,
  BRITISH,
  SOVIET,
  {
    name: /italian/i,
    ww1: soldier(hat('dome', '#7d8a72', { crest: { kind: 'comb', color: '#7d8a72' } }), '#7d8a72'),
    ww2: soldier(hat('dome', '#7a8060'), '#a0966a'),
  },
  {
    name: /romanian/i,
    ww1: soldier(hat('dome', '#8a94a0', { crest: { kind: 'comb', color: '#8a94a0' } }), '#8a94a0'),
    ww2: soldier(hat('wide', '#7a7650'), '#8f8558'),
  },
  {
    name: /serbian/i,
    ww1: soldier(hat('cap', '#7d7a68'), '#8a8672'),
    ww2: soldier(hat('cap', '#7d7a68'), '#8a8672'),
  },
  {
    name: /polish/i,
    ww1: soldier(hat('cap', '#7a7a58'), '#7a7a58'),
    ww2: soldier(hat('dome', '#5f6448'), '#85805a'),
  },
  {
    name: /arab|senussi/i,
    ww1: soldier(hat('hood', WHITE, { guard: WHITE, badge: BLACK }), '#d8cdb0', {
      cape: '#6b4a3a',
    }),
    ww2: soldier(hat('hood', WHITE, { guard: WHITE, badge: BLACK }), '#d8cdb0'),
  },
  {
    name: /ottoman|dardanelles forts/i,
    ww1: soldier(hat('wide', '#b09a68'), '#a3986c'),
    ww2: soldier(hat('wide', '#b09a68'), '#a3986c'),
  },
  {
    name: /austro-hungarian/i,
    ww1: soldier(hat('cap', '#7f93a8'), '#8aa0b5'),
    ww2: soldier(hat('cap', '#7f93a8'), '#8aa0b5'),
  },
  {
    name: /bulgarian/i,
    ww1: soldier(hat('cap', '#8a6a4a'), '#94765a'),
    ww2: soldier(hat('cap', '#8a6a4a'), '#94765a'),
  },
  {
    name: /chinese|national revolutionary/i,
    ww1: soldier(hat('cap', '#6f7f95'), '#7a8aa0'),
    ww2: soldier(hat('dome', '#5f6f80', { guard: '#5f6f80' }), '#7a8aa0'),
  },
  {
    name: /netherlands/i,
    ww1: soldier(hat('dome', '#6f7f68'), '#7a8a70'),
    ww2: soldier(hat('dome', '#6f7f68', { guard: '#6f7f68' }), '#7a8a70'),
  },
];

const GERMAN_1914 = soldier(
  hat('dome', '#4a4c44', { crest: { kind: 'spike', color: GOLD }, badge: GOLD }),
  FELDGRAU,
);
const GERMAN_1940 = soldier(hat('dome', '#525c50', { guard: '#525c50' }), FELDGRAU);
const JAPANESE = soldier(hat('dome', '#8a7d4a', { badge: GOLD }), '#a8965a');
/** What a modern side wears when a unit's name tells nothing. */
const MODERN_DEFAULTS: Record<string, WarriorLook> = {
  entente: BRITISH.ww1,
  'german-imperial': GERMAN_1914,
  allies: AMERICAN.ww2,
  'allies-pacific': AMERICAN.ww2,
  soviet: SOVIET.ww2,
  'german-cross': GERMAN_1940,
  japan: JAPANESE,
};

function modernLook(flag: string | undefined, year: number, name: string): WarriorLook | null {
  const fallback = flag ? MODERN_DEFAULTS[flag] : undefined;
  // Everyone under these flags wears one uniform, whoever they face.
  if (flag === 'soviet' || flag === 'japan') return fallback ?? null;
  let best: { at: number; look: WarriorLook } | null = null;
  for (const n of NATIONS) {
    const at = name.search(n.name);
    if (at >= 0 && (!best || at < best.at)) best = { at, look: year < 1930 ? n.ww1 : n.ww2 };
  }
  // "OB West: the army in occupied France", "vs. the French": an Axis army
  // named after where it stands. Only its allies are dressed by name.
  if (best && flag === 'german-cross' && !/^(italian|romanian)/i.test(name)) best = null;
  return best?.look ?? fallback ?? null;
}

// ── The choice ──────────────────────────────────────────────────

const ARMIES: Record<string, Army> = {
  athens: ATHENS,
  'greek-lambda': SPARTA,
  macedon: MACEDON,
  persia: PERSIA,
  rome: ROME,
  carthage: CARTHAGE,
  wessex: WESSEX,
  normandy: NORMANDY,
  seljuk: SELJUK,
  timurid: TIMURID,
  'byzantine-labarum': byzantine('#7d3a9c'),
  palaiologan: byzantine('#8a2c5a'),
  'england-royal': ENGLAND,
  'france-ancient': FRANCE_MEDIEVAL,
  ottoman: OTTOMAN,
  'burgundy-cross': HOLY_LEAGUE,
  'france-tricolor': NAPOLEONIC_FRANCE,
  'union-flag': COALITION,
};

/** Year from which soldiers wear field uniforms and carry rifles. */
const MODERN_YEAR = 1900;

export interface UnitDress {
  flag?: string;
  /** The side's colour, for an army without a wardrobe of its own. */
  color: string;
  /** BCE years are negative. */
  year: number;
  type: UnitType;
  name: string;
}

const chosen = new Map<string, WarriorLook>();

export function warriorLookFor(u: UnitDress): WarriorLook {
  const key = [u.flag, u.color, u.year, u.type, u.name].join('|');
  let result = chosen.get(key);
  if (!result) {
    result = chooseLook(u);
    chosen.set(key, result);
  }
  return result;
}

function chooseLook(u: UnitDress): WarriorLook {
  if (u.year >= MODERN_YEAR) {
    const base = modernLook(u.flag, u.year, u.name) ?? soldier(hat('dome', OLIVE), u.color);
    if (u.type === 'artillery' || u.type === 'siege') return { ...base, weapon: 'none' };
    if (u.type === 'command') return { ...base, hat: hat('cap', base.torso, { badge: GOLD }) };
    return base;
  }
  const a = (u.flag && ARMIES[u.flag]) || plainArmy(u.color);
  const crewed = ['artillery', 'siege', 'elephants', 'command'].includes(u.type);
  const special = crewed ? undefined : a.named?.find(([re]) => re.test(u.name))?.[1];
  return special ?? byType(a, u.type);
}

/** Flags with a wardrobe (tests check that every scenario's flag has one). */
export function hasWardrobe(flag: string): boolean {
  return flag in ARMIES || flag in MODERN_DEFAULTS;
}

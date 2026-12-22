/** Where a unit's soldiers stand around its centre, in sprite pixels (pure). */
import {
  BATTLE_SIDE_COLUMN_FOOT_PX,
  BATTLE_SIDE_COLUMN_WIDE_PX,
  BATTLE_SIDE_DROP_PX,
  BATTLE_SIDE_ROW_PX,
} from '../constants.js';
import type { Facing } from './battleTypes.js';

export interface Slot {
  dx: number;
  dy: number;
}

/**
 * Ranks perpendicular to the unit's facing, the front rank first.
 *
 * Facing up or down, the ranks close up: seen from the front, heads show over
 * shoulders. Facing left or right, men in a rank stand one below the other on
 * screen, so each needs a whole head of room or the helmets merge into a
 * column: at most three to a rank, with the rest falling in behind.
 *
 * `wide`: mounts and vehicles, which are longer than a man is.
 */
export function formation(n: number, facing: Facing, wide = false): Slot[] {
  const sideways = facing === 'left' || facing === 'right';
  const perRank = sideways ? (n <= 2 ? n : n <= 4 ? 2 : 3) : Math.min(4, n);
  const forward = facing === 'down' || facing === 'right' ? 1 : -1;
  const slots: Slot[] = [];
  for (let i = 0; i < n; i++) {
    const rank = Math.floor(i / perRank);
    const inRank = Math.min(perRank, n - rank * perRank);
    const across = (i % perRank) - (inRank - 1) / 2;
    if (sideways) {
      const column = wide ? BATTLE_SIDE_COLUMN_WIDE_PX : BATTLE_SIDE_COLUMN_FOOT_PX;
      slots.push({
        dx: (4 - rank * column) * forward,
        dy: across * BATTLE_SIDE_ROW_PX + BATTLE_SIDE_DROP_PX,
      });
    } else {
      slots.push({ dx: across * 10, dy: (4 - rank * 8) * forward });
    }
  }
  return slots;
}

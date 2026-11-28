import { resources } from '../define';

/** Qingxiao's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  // Stringblade hits: the game data's gauge slots 0 / 1, stored ×100 (doubled by Heaven's Clarity in the machine)
  QinHeart: { key: 'qin', label: 'Qin Heart', max: 100, dataSlot: 0, dataScale: 100 },
  SwordCadence: { key: 'cadence', label: 'Sword Cadence', max: 100, dataSlot: 1, dataScale: 100 },
  /**
   * Ephemeral Transcendence. Not in the damage data and the text gives no number: each of its Basics gives 25 (skills.ts),
   * an estimate so a full 4-stage string fills it. Replace from a recording.
   */
  HeartSwordIntent: { key: 'intent', label: 'Heart Sword Intent', max: 100 },
});
export type ResourceName = keyof typeof Resource;

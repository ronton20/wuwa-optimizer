import { resources } from '../define';

/** Cartethyia's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  SwordOfDivinity: { key: 'divinity', label: "Sword of Divinity's Shadow", max: 1 },
  SwordOfDiscord: { key: 'discord', label: "Sword of Discord's Shadow", max: 1 },
  SwordOfVirtue: { key: 'virtue', label: "Sword of Virtue's Shadow", max: 1 },
  /**
   * Fleurdelys' Conviction: not in the damage data. Each move's gain (skills.ts) was read off the ring around her
   * Liberation button in the owner's ToA floor 1 clip (cartethyia/toa_1, 10 fps, 2026-11-27): steps matched to the press
   * list by time, so single values are ±3; the total (0 → 120) is exact. Moves not in that clip: 10 (estimate).
   */
  Conviction: { label: 'Conviction', max: 120 },
});
export type ResourceName = keyof typeof Resource;

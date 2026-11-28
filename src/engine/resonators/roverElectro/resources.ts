import { resources } from '../define';

/** Rover: Electro's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  // Normal Attacks, Thunderclap, Repel and the Intro: the game data's gauge slot 0, stored ×100
  ElectricSurge: { key: 'surge', label: 'Electric Surge', max: 120, dataSlot: 0, dataScale: 100 },
});
export type ResourceName = keyof typeof Resource;

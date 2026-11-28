import { resources } from '../define';

/** Suoming's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  // Basic Attacks, Dodge Counters and Crimson Gleam: the game data's gauge slot 0; Liberation and Deep Mind Intros: +200
  Delusion: { label: 'Delusion', max: 800, dataSlot: 0 },
});
export type ResourceName = keyof typeof Resource;

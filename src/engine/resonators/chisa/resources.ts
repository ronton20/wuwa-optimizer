import { resources } from '../define';

/** Chisa's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  // Normal Attacks and Eye of Unraveling restore it, Sawring - Blitz spends it: the game data's gauge slot 0
  RingOfChainsaw: { key: 'ring', label: 'Ring of Chainsaw', max: 100, dataSlot: 0 },
});
export type ResourceName = keyof typeof Resource;

import { resources } from '../define';

/** Lily's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  // Basic, Mid-air and Dodge Counter hits: the game data's gauge slot 0; her Blends and Eternal Bloom: +130
  DreamPerfume: { key: 'perfume', label: 'Dream Perfume', max: 300, dataSlot: 0 },
});
export type ResourceName = keyof typeof Resource;

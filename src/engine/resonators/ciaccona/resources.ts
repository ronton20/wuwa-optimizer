import { resources } from '../define';

/** Ciaccona's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  MusicalEssence: { key: 'essence', label: 'Musical Essence', max: 3 },
});
export type ResourceName = keyof typeof Resource;

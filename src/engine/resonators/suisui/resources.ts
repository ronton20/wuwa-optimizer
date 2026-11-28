import { resources } from '../define';

/** Suisui's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  CloudBreath: { key: 'cloud', label: 'Cloud Breath', max: 120 },
  FloralEpistle: { key: 'epistle', label: 'Floral Epistle', max: 600 },
});
export type ResourceName = keyof typeof Resource;

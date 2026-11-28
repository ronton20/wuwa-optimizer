import { resources } from '../define';

/** Lucilla's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  // every 50 Trace is a Photo (up to 3)
  Trace: { label: 'Trace', max: 150 },
});
export type ResourceName = keyof typeof Resource;
export const TRACE_PER_PHOTO = 50;

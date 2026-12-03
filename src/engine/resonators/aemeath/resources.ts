import { resources } from '../define';

/**
 * Aemeath's resources (Forte text). Synchronization Rate: each hit's gain is in the data (gauge slot 1, stored ×100;
 * the scale is read off Prydwen's loop, which reaches exactly 100 / 200 where it casts Seraphic Duet / Finale), plus
 * 40 from her Intro, 30 from Overdrive and 200 from a Charged II Heavy Attack in Instant Response + Unbound (skills.ts).
 * Resonance Rate: +1 per Seraphic Duet and Overdrive, +1 more with Starlume Acceleration.
 */
export const Resource = resources({
  SynchronizationRate: { key: 'sync', label: 'Synchronization Rate', max: 200, dataSlot: 1, dataScale: 100 },
  ResonanceRate: { key: 'rate', label: 'Resonance Rate', max: 4 },
});
export type ResourceName = keyof typeof Resource;

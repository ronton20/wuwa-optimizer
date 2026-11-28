import { resources } from '../define';
import { Sequence } from './enums';

/** Denia's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  /**
   * Stagecraft Form Normal Attacks build it (the game data's gauge slot 0). Breakdown Form Basic Attacks consume it on
   * hit: the text doesn't say how much; 25 each (skills.ts) is an estimate so one 4-stage string uses a full 100.
   */
  VoidParticle: { key: 'void', label: 'Void Particle', max: 100, dataSlot: 0 },
  // Breakdown Form Normal Attacks and Beckon build it: the game data's gauge slot 2 (twice as fast with Void Particle)
  ConformalCharge: { key: 'charge', label: 'Conformal Charge', max: 100, dataSlot: 2 },
  DarkCore: { key: 'cores', label: 'Dark Cores', max: 3, maxFrom: { seq: 3, max: 5, source: Sequence.S3 } },
});
export type ResourceName = keyof typeof Resource;

import type { Resonator } from '../types';
import { Skill } from './skills';

/** Phoebe: everything the calculator and the rotation simulator know about this Resonator. */
export const phoebe: Resonator = {
  name: 'Phoebe',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
};

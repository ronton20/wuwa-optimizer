import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';

/** Carlotta: everything the calculator and the rotation simulator know about this Resonator. */
export const carlotta: Resonator = {
  name: 'Carlotta',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
};

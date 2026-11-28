import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';

/** Galbrena: everything the calculator and the rotation simulator know about this Resonator. */
export const galbrena: Resonator = {
  name: 'Galbrena',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
};

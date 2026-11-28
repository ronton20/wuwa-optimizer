import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';

/** Luuk Herssen: everything the calculator and the rotation simulator know about this Resonator. */
export const luukHerssen: Resonator = {
  name: 'Luuk Herssen',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Tune Strain - Interfered stacking',
  ],
};

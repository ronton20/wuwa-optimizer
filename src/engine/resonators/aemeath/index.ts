import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';
import { team } from './team';

/** Aemeath: everything the calculator and the rotation simulator know about this Resonator. */
export const aemeath: Resonator = {
  name: 'Aemeath',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Tune Rupture / Fusion Burst DMG (Trails, Starburst, S2 and S6 effects)',
  ],
};

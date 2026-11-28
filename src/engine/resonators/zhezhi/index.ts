import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';
import { team } from './team';

/** Zhezhi: everything the calculator and the rotation simulator know about this Resonator. */
export const zhezhi: Resonator = {
  name: 'Zhezhi',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'S5 extra Inklit Spirits and S6 extra Ivory Herald',
  ],
};

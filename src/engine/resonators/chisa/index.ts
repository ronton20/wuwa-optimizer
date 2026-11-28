import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { chisaMachine } from './machine';

/** Chisa: everything the calculator and the rotation simulator know about this Resonator. */
export const chisa: Resonator = {
  name: 'Chisa',
  verified: true, // checked against in-game numbers
  signatureWeapon: 'Kumokiri',
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: chisaMachine, // rotation buttons: machine.ts
  // measured times: each line's `seconds` (skills.ts); here what has no line
  timings: {
    source: 'ToA floor 1 (cartethyia/toa_1), 2026-11-27',
    kinds: { echo: 1.0 }, // Echo → Serrated Loop: 1.04 s
  },
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'S1 fixed 61,803 Havoc DMG',
    'Sawring - Eradication Ring of Chainsaw bonus: rotations only (the single-hit view counts none spent)',
  ],
};

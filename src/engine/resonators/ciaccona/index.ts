import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { ciacconaMachine } from './machine';

/** Ciaccona: everything the calculator and the rotation simulator know about this Resonator. */
export const ciaccona: Resonator = {
  name: 'Ciaccona',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: ciacconaMachine, // rotation buttons: machine.ts
  // measured times: each line's `seconds` (skills.ts); here what has no line
  timings: {
    source: 'ToA floor 1 (cartethyia/toa_1), 2026-11-27',
    kinds: { intro: 0.8 },
    moves: { Jump: 0.2 },
  },
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Yellow Tonic’s Spectro Frazzle (her Tonic always counts as Green: Aero Erosion)',
  ],
};

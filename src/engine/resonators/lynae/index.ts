import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';
import { team } from './team';
import { Resource } from './resources';
import { lynaeMachine } from './machine';

/** Lynae: everything the calculator and the rotation simulator know about this Resonator. */
export const lynae: Resonator = {
  name: 'Lynae',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  // shown on screen: parts of the kit that aren't in the numbers
  machine: lynaeMachine, // rotation buttons: machine.ts
  tune: { rupture: { line: Skill.TuneRuptureResponseSpectralAnalysis }, strain: {} },
  notModelled: [
    'Tune Break DMG itself (not in the game data)',
    'Spray Paint: Photochromic Flux every 2s for 5s after Visual Impact (only the hits inflict it)',
  ],
};

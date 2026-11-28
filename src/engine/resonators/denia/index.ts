import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { deniaMachine } from './machine';

/** Denia: everything the calculator and the rotation simulator know about this Resonator. */
export const denia: Resonator = {
  name: 'Denia',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: deniaMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'S6: Fusion Burst +200% multiplier on the main target without clearing the stacks',
    'Fusion Burst’s once-per-2s-per-skill limit',
    'Tune Break Boost (Tune Strain mode)',
    'Void Particle hits counting as Resonance Liberation DMG',
    'S3 Dark Core 1200% hit',
    'Rotations: Void Particle spent per Breakdown Basic Attack is an estimate (skills.ts); Dark Cores every 12 s and Void Particle per second in Entropy Shift aren’t timed; Erosion Field’s 30 s of ticks count at the cast',
  ],
};

import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { hsinMachine } from './machine';

/** Hsin: everything the calculator and the rotation simulator know about this Resonator. */
export const hsin: Resonator = {
  name: 'Hsin',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: hsinMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Soaring Pillar hits from Edict (one per second after Formshift, up to 21)',
    'Answering / Illumining Heart per move: estimates (skills.ts, see resources.ts)',
    'Electro Flare from Formshift and Fleeting Thunder (filling to the stack limit), Thunderglow / Heart of Thunder hits (S1), S3 extra Electro Flare hit, S6 Electro Flare crits',
    'Unison Boon from Hsin for teammates',
    'Rotations: Unison’s 5 s after Formshift isn’t timed (kept until the switch)',
  ],
};

import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { hiyukiMachine } from './machine';

/** Hiyuki: everything the calculator and the rotation simulator know about this Resonator. */
export const hiyuki: Resonator = {
  name: 'Hiyuki',
  verified: true, // checked against in-game numbers
  signatureWeapon: 'Frostburn',
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: hiyukiMachine, // rotation buttons: machine.ts
  // measured times: each line's `seconds` (skills.ts); here what has no line
  timings: {
    source: 'ToA floors 1 and 3 (hiyuki/toa_1, toa_3), 2026-11-27; training-room animations (hiyuki/Hiyuki timings.mp4), 2026-11-28',
    kinds: { intro: 1.6 }, // switching in with Outro + Intro hides the UI for 1.48–1.70 s (4 switches)
  },
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Glacio Bite DMG and its Snow Rust / S6 Amplify: rotations only',
    'Outro: Glacio Amplify for teammates (Phase 3)',
  ],
};

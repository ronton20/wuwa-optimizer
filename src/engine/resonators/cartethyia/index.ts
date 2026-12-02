import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { cartethyiaMachine } from './machine';

/** Cartethyia: everything the calculator and the rotation simulator know about this Resonator. */
export const cartethyia: Resonator = {
  name: 'Cartethyia',
  verified: true, // checked against in-game numbers
  signatureWeapon: "Defier's Thorn",
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: cartethyiaMachine, // rotation buttons: machine.ts
  // measured times: each line's `seconds` (skills.ts); here what has no line
  timings: {
    source: 'ToA floor 1 (cartethyia/toa_1), 2026-11-27',
    // switch → Resonance Skill: 4.7 s for Intro + Basic 2, 3, 4; her Basics ~0.62 each, so the Intro gets the rest (estimate)
    kinds: { intro: 2.85, echo: 0.8 },
    moves: { Jump: 0.3 },
  },
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Aero Erosion DMG: rotations only; Fleurdelys’ halved tick interval isn’t simulated; S2’s stack limit raise lasts the rest of the rotation (the text gives no duration)',
    'S2: 3 Aero Erosion + an immediate Aero Erosion hit',
    'Outro: Aero Amplify for teammates (Phase 3)',
  ],
};

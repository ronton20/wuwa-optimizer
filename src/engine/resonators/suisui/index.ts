import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { suisuiMachine } from './machine';

/** Suisui: everything the calculator and the rotation simulator know about this Resonator. */
export const suisui: Resonator = {
  name: 'Suisui',
  verified: false, // checked against in-game numbers
  signatureWeapon: "Firstlight's Herald",
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: suisuiMachine, // rotation buttons: machine.ts
  // measured times: each line's `seconds` (skills.ts)
  timings: { source: 'ToA floors 1 and 3 (hiyuki/toa_1, toa_3), 2026-11-27' },
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    "Healing (Enrichment, Spring's Birth, Plume Step)",
  ],
};

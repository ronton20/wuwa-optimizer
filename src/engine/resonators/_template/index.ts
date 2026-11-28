// TEMPLATE: start a Resonator with `npm run new-resonator -- "<Name>"` (it copies this folder, writes enums.ts from the
// game data and registers it), then replace every example from `npm run kit -- "<Name>"` (skill `model-character`).
// Delete what the Resonator doesn't need (no team buffs → no team.ts; no recordings → no timings.ts).
import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { templateMachine } from './machine';

/** Template: everything the calculator and the rotation simulator know about this Resonator. */
export const template: Resonator = {
  name: 'Template', // exact in-game name, as in the game data
  verified: false, // true once a few in-game damage numbers match
  signatureWeapon: 'Template Weapon', // optional: their signature weapon's exact name
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: templateMachine, // rotation buttons: machine.ts
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  // measured times with no line (per kind of action, moves like Jump); the rest is each line's `seconds`
  timings: { source: 'ToA floor 1 (template/toa_1), 2026-01-01', kinds: { intro: 1.2 }, moves: { Jump: 0.3 } },
  // shown on screen: parts of the kit that aren't in the numbers, in plain words (estimates too)
  notModelled: [
    'Healing',
    'Rotations: Template Charge per move is an estimate (TEMPLATE_CHARGE_PER_SKILL)',
  ],
  // optional: the same for team buffs (Team tab)
  teamNotModelled: [],
};

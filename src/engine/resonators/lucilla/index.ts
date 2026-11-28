import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { lucillaMachine } from './machine';

/** Lucilla: everything the calculator and the rotation simulator know about this Resonator. */
export const lucilla: Resonator = {
  name: 'Lucilla',
  verified: false, // checked against in-game numbers
  signatureWeapon: 'Freeze Frame',
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: lucillaMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Her own hits in Resonance Mode - Echo count as Echo Skill DMG in game; here they stay Basic Attack DMG',
  ],
};

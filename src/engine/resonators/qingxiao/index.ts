import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { qingxiaoMachine } from './machine';

/** Qingxiao: everything the calculator and the rotation simulator know about this Resonator. */
export const qingxiao: Resonator = {
  name: 'Qingxiao',
  verified: true, // checked against in-game numbers
  signatureWeapon: 'Glint of Clouds',
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: qingxiaoMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'S1 Juque Perdition: its row exists, rotations don’t trigger it',
    'Mindlock stacks follow their toggle (not counted from her moves)',
    'Heart Sword Intent per Ephemeral Transcendence Basic: estimate (skills.ts)',
  ],
};

import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { mornyeMachine } from './machine';

/** Mornye: everything the calculator and the rotation simulator know about this Resonator. */
export const mornye: Resonator = {
  name: 'Mornye',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: mornyeMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Healing, Interfered Marker DMG increase',
    'Tune Rupture Response - Particle Jet bonus (S5)',
    'Rotations: Rest Mass Energy and Relative Momentum per move are estimates (skills.ts)',
  ],
};

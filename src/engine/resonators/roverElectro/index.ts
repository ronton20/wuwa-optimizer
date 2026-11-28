import type { Resonator } from '../types';
import { Skill } from './skills';
import { Resource } from './resources';
import { buffs } from './buffs';
import { team } from './team';
import { roverElectroMachine } from './machine';

/** Rover: Electro: everything the calculator and the rotation simulator know about this Resonator. */
export const roverElectro: Resonator = {
  name: 'Rover: Electro',
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  resources: Object.values(Resource), // what the machine tracks: resources.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  team, // what they give teammates (Team tab): team.ts
  machine: roverElectroMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'Electro Flare DMG: rotations only',
    'Rotations: Thunder Bane once per Thrum of All Sounds stage (estimate; the text says every hit), Thunder Rage drain not timed',
    'Basic Attack chains into a Thrum of All Sounds stage (rotations follow the plain Thrum order)',
  ],
};

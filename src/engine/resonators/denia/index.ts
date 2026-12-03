import type { Resonator } from '../types';
import { Skill } from './skills';
import { ResonanceMode } from './enums';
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
  tune: { strain: { mode: ResonanceMode.TuneStrain } }, // Tune Strain responder (raises the Tune Strain - Interfered stack limit by 1)
  machine: deniaMachine, // rotation buttons: machine.ts
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [
    'S6: Fusion Burst +200% multiplier on the main target without clearing the stacks',
    'Fusion Burst’s once-per-2s-per-skill limit',
    'Off-Tune Level (her +50% / S2 +100% of the max): Tune Break timing is where the rotation places it',
    'Etched Colors: Tune Break Boost from Off-Tune Buildup Rate is a toggle (+40 at 150%; not a stat here)',
    'S2 Tune Break Boost +20 reaches the whole team (the text: the Resonator who inflicted it)',
    'Void Particle hits counting as Resonance Liberation DMG',
    'S3 Dark Core 1200% hit',
    'Rotations: Void Particle spent per Breakdown Basic Attack is an estimate (skills.ts); Dark Cores every 12 s and Void Particle per second in Entropy Shift aren’t timed; Erosion Field’s 30 s of ticks count at the cast',
  ],
};

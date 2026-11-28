// Public API of the damage engine. Pure TypeScript — no React — so the optimizer can run it in a Web Worker.
//
//   damage/      the damage formula, stat sheet, enemy DEF/RES, Negative Status damage
//   effects/     collecting buffs: weapons, echoes and sets, teammate gear, mechanics a buff needs
//   resonators/  one folder per Resonator: kit, team buffs, rotation machine, timings
//   rotation/    rotation simulator: machine building blocks, timing, Negative Statuses on the target
//   optimizer/   single-hit optimizer (Web Worker) and stat weights
export { computeDamage, BREAKDOWN_GROUPS, type HitResult, type DamageOptions, type Zones } from './damage/damage';
export { computeStats, type Stats, type Contribution, type ContributionGroup } from './damage/stats';
export { DEFAULT_ENEMY, uniformRes, defMultiplier, resMultiplier } from './damage/enemy';
export { collectEffects, resolveEffects, conditionKey, conditionMaxes, teammateEffects, teammateView, inMode, modeChoice } from './effects';
export { TEAM_ECHOES, TEAM_SETS, TEAM_WEAPONS, echoBaseName } from './effects/teammateGear';
export { NOT_MODELLED, UNVERIFIED, SIGNATURE, signatureOf, TEAM_KITS, TEAM_NOT_MODELLED } from './resonators';
export { statWeights, rollValues, echoScores, type StatWeight, type RollValue, type EchoScore } from './optimizer/statWeights';
export type { Build, EchoPiece, Effect, Enemy, Teammate } from './types';

import data from '../data/current';
import { KITS } from './resonators';
/** Every playable Resonator. */
export const PLAYABLE = data.characters;
/** True when a character's own conditional buffs (inherents, Forte, sequences) are modelled. */
export const hasKit = (name: string) => Boolean(KITS[name]);

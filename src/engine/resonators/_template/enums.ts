import { modes } from '../define';

/**
 * Template's own terms. For a real Resonator this file is generated from the game data (`npm run new-resonator`,
 * scripts/resonatorEnums.ts): every non-damage detail line, sequences, inherents and skill names. The damage lines are
 * in skills.ts. Add the kit's own sub-terms (a Forte effect's name) to the matching group by hand.
 */

/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */
export const Value = {
  TemplateSkillCooldown: 'Template Skill Cooldown',
} as const;

/** Sequences, as a buff's `source`. */
export const Sequence = {
  S1: 'S1 · Template Sequence 1',
  S2: 'S2 · Template Sequence 2',
  S3: 'S3 · Template Sequence 3',
  S4: 'S4 · Template Sequence 4',
  S5: 'S5 · Template Sequence 5',
  S6: 'S6 · Template Sequence 6',
} as const;

/** Inherent skills, as a buff's `source`. */
export const Inherent = {
  TemplateInherent: 'Inherent · Template Inherent',
} as const;

/** Forte Circuit and its effects, as a buff's `source`. */
export const Forte = {
  TemplateForte: 'Forte · Template Forte',
} as const;

/** Outro Skill, as a buff's `source`. */
export const Outro = {
  TemplateOutro: 'Outro · Template Outro',
} as const;

/** Resonance Mode: a picker in the Buffs tab (build.conditions['c.tpl.mode']). Only for kits that have one. */
export const ResonanceMode = modes('c.tpl.mode', 'Resonance Mode', { OptionA: 'Option A', OptionB: 'Option B' });

/** Situations the rotation machine tracks that change a skill line's numbers (skills.ts `changes` with `when`). */
export const When = {
  AfterSkill: 'after her Resonance Skill',
} as const;

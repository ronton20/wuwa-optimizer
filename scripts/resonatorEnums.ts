/**
 * Writes a Resonator's enums.ts from the game data: every non-damage skill-detail row (Value), (damage rows: skills.ts)
 * their sequences and inherent skills, and the names of their skills (Forte, Liberation, Intro, Outro…).
 * Used by `npm run new-resonator` (and once to convert the existing Resonators). Terms the data doesn't name
 * (a Forte sub-effect like "Void Particle") are passed in as `extraSources` and kept.
 */
import type { Character, SkillKind } from '../src/data/types';

/** "Basic Attack - Present Self Stage 3" → "BasicAttackPresentSelfStage3" */
export const pascal = (s: string) => {
  const words = s.replace(/['’]/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean);
  const name = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  return /^\d/.test(name) ? `_${name}` : name;
};

const GENERIC = /^(Skill|DMG|Skill DMG)$/i;
const SOURCE_KINDS: Partial<Record<SkillKind, string>> = { Normal: 'Basic Attack', Skill: 'Skill', Liberation: 'Liberation', Forte: 'Forte', Intro: 'Intro', Outro: 'Outro' };
/** which const a source prefix goes in */
const GROUP_OF: Record<string, string> = {
  'Basic Attack': 'BasicAttack', Skill: 'ResonanceSkill', Liberation: 'Liberation', Forte: 'Forte', Intro: 'Intro', Outro: 'Outro', Inherent: 'Inherent',
};

function rowKeys(c: Character) {
  const rows = c.skills.flatMap((s) => s.rows.map((r) => ({ skill: s, r, damage: !!r.hits?.length })));
  const base = (x: (typeof rows)[number]) => {
    // damage rows drop "DMG" from their names ("Erosion Field DMG per tick" → ErosionFieldPerTick)
    const label = x.damage ? x.r.label.replace(/\bDMG\b/g, ' ').replace(/\s+/g, ' ').trim() : x.r.label.replace(/ DMG$/, '').trim();
    return GENERIC.test(label) || label === '' ? pascal(x.skill.name) : pascal(label);
  };
  const keyed = rows.map((x) => ({ ...x, key: base(x) }));
  // the same name in two skills: prefix the skill kind (IntroStage4, NormalStage4)
  for (const group of [true, false]) {
    const list = keyed.filter((x) => x.damage === group);
    const count = new Map<string, number>();
    for (const x of list) count.set(x.key, (count.get(x.key) ?? 0) + 1);
    for (const x of list) if ((count.get(x.key) ?? 0) > 1) x.key = `${x.skill.kind}${x.key}`;
    const seen = new Map<string, number>();
    for (const x of list) { const n = (seen.get(x.key) ?? 0) + 1; seen.set(x.key, n); if (n > 1) x.key = `${x.key}${n}`; }
  }
  return keyed;
}

/** The skills.ts key of a damage row ('Erosion Field DMG per tick' → ErosionFieldPerTick). */
export function rowKeyOf(c: Character, kind: SkillKind, label: string) {
  return rowKeys(c).find((x) => x.damage && x.skill.kind === kind && x.r.label === label)?.key;
}
export function valueKeyOf(c: Character, label: string) {
  return rowKeys(c).find((x) => !x.damage && x.r.label === label)?.key;
}

const q = (s: string) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);

export function enumsFile(c: Character, extraSources: string[] = [], modesCode = '') {
  const keyed = rowKeys(c);
  const out: string[] = [];
  if (modesCode) out.push(`import { modes } from '../define';`, '');
  out.push(`/**\n * ${c.name}'s own terms, from the game data (scripts/resonatorEnums.ts). Use these instead of typing names:\n * \`source: Sequence.S2\`, \`mode: ResonanceMode.X\`. The damage lines are in skills.ts.\n */`);
  out.push('');
  out.push(`/** Every other Skill Detail line (cooldowns, costs, per-stack bonuses): their labels. */\nexport const Value = {`);
  for (const x of keyed.filter((y) => !y.damage)) out.push(`  ${x.key}: ${q(x.r.label)},`);
  out.push(`} as const;\n`);
  // sources: sequences, inherents, skill names, plus the kit's own sub-terms
  out.push(`/** Sequences, as a buff's \`source\`. */\nexport const Sequence = {`);
  c.sequences.forEach((s, i) => out.push(`  S${i + 1}: ${q(`S${i + 1} · ${s.name}`)},`));
  // a sequence that changes another skill ("S3 · Between the Stars (enhanced)")
  for (const src of [...new Set(extraSources)]) {
    const m = src.match(/^S(\d) · (.+)$/);
    if (m && src !== `S${m[1]} · ${c.sequences[Number(m[1]) - 1]?.name}`) out.push(`  S${m[1]}${pascal(m[2])}: ${q(src)},`);
  }
  out.push(`} as const;\n`);
  const groups = new Map<string, Map<string, string>>();
  const add = (prefix: string, name: string) => {
    const g = GROUP_OF[prefix];
    if (!g) return;
    if (!groups.has(g)) groups.set(g, new Map());
    const m = groups.get(g)!;
    const value = `${prefix} · ${name}`;
    if ([...m.values()].includes(value)) return;
    let key = pascal(name);
    while (m.has(key)) key += '_';
    m.set(key, value);
  };
  for (const s of c.skills) {
    if (s.kind === 'Inherent') add('Inherent', s.name);
    const p = SOURCE_KINDS[s.kind];
    if (p) add(p, s.name);
  }
  const odd: string[] = [];
  for (const src of extraSources) {
    const m = src.match(/^(Basic Attack|Skill|Liberation|Forte|Intro|Outro|Inherent) · (.+)$/);
    if (m) add(m[1], m[2]);
    else if (!/^S\d( · .*)?$/.test(src)) odd.push(src);
  }
  const DOC: Record<string, string> = {
    Inherent: 'Inherent skills', Forte: 'Forte Circuit and its effects', Liberation: 'Resonance Liberation and its effects', ResonanceSkill: 'Resonance Skill',
    BasicAttack: 'Normal Attack', Intro: 'Intro Skill', Outro: 'Outro Skill',
  };
  for (const g of ['Inherent', 'Forte', 'Liberation', 'ResonanceSkill', 'BasicAttack', 'Intro', 'Outro']) {
    const m = groups.get(g);
    if (!m?.size) continue;
    out.push(`/** ${DOC[g]}, as a buff's \`source\`. */\nexport const ${g} = {`);
    for (const [k, v] of m) out.push(`  ${k}: ${q(v)},`);
    out.push(`} as const;\n`);
  }
  if (odd.length) {
    out.push(`/** Other buff sources of this kit. */\nexport const OtherSource = {`);
    for (const v of odd) out.push(`  ${pascal(v)}: ${q(v)},`);
    out.push(`} as const;\n`);
  }
  if (modesCode) out.push(modesCode.trim() + '\n');
  return out.join('\n');
}

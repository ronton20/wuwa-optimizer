/**
 * A Resonator's skills.ts: one line object per damage line (Skill Detail row with hits). The `data: {…}` of each
 * line is written from the game data here; everything else on the line is hand-written and kept.
 *   skillsFile(c, …)        a new skills.ts (npm run new-resonator)
 *   refreshSkillData(c, s)  the same file with every `data` updated from the game data (npm run data:build)
 */
import type { Character, SkillKind } from '../src/data/types';
import { rowKeyOf } from './resonatorEnums';

const q = (s: string) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);
const num = (n: number) => String(Number(n.toFixed(6)));

/** The `data: {…}` text of a line, from the game data. */
export function lineData(c: Character, kind: SkillKind, label: string) {
  const skill = c.skills.find((s) => s.kind === kind && s.rows.some((r) => r.label === label))!;
  const row = skill.rows.find((r) => r.label === label)!;
  const hits = row.hits ?? [];
  const uniq = (xs: string[]) => [...new Set(xs)].join('/');
  const sum = (f: (h: (typeof hits)[number]) => number | undefined) => hits.reduce((a, h) => a + (f(h) ?? 0) * h.count, 0);
  const parts = [
    `multiplier: ${q(row.values.at(-1) ?? '')}`,
    `scaling: ${q(uniq(hits.map((h) => h.scaling)))}`,
    `element: ${q(uniq(hits.map((h) => h.element)))}`,
    `type: ${q(uniq(hits.map((h) => h.dmgType)))}`,
  ];
  const concerto = sum((h) => h.concerto), energy = sum((h) => h.energy);
  if (concerto) parts.push(`concerto: ${num(concerto)}`);
  if (energy) parts.push(`energy: ${num(energy)}`);
  const gauges = [0, 1, 2, 3, 4].map((slot) => [slot, sum((h) => h.special?.[slot])] as const).filter(([, v]) => v);
  if (gauges.length) parts.push(`gauges: { ${gauges.map(([s, v]) => `${s}: ${num(v)}`).join(', ')} }`);
  parts.push(`skillIcon: 'skill:${skill.id}'`);
  return `data: { ${parts.join(', ')} }`;
}

export interface HandFields { [rowKey: string]: string[] }

/** A whole skills.ts. `hand`: extra field lines per row key (already formatted, e.g. "seconds: 0.7"). */
export function skillsFile(c: Character, hand: HandFields = {}, imports: string[] = [], hasResources = false) {
  const out: string[] = [];
  out.push(`import { lineOf } from '../define';`);
  out.push(...imports);
  if (hasResources) out.push(`import type { ResourceName } from './resources';`);
  out.push('');
  out.push(`const line = lineOf<${hasResources ? 'ResourceName' : 'never'}>();`);
  out.push('');
  out.push(`/**
 * ${c.name}'s skill lines: every damage line of their kit, by skill. Use them by name: \`ref(Skill.X)\` in the machine,
 * \`appliesTo: { rows: [Skill.X] }\` in a buff.
 *   data      the game data's numbers for the line: generated (npm run data:build refreshes it and keeps the rest).
 *             A test fails if it differs from the data; fix a wrong number in scripts/data/build.ts, not here.
 *   gains     resources its hits give on top of the data's gauges; spends: resources it costs (resources.ts)
 *   inflicts  Negative Status stacks it inflicts
 *   changes   what changes those numbers: from a sequence (seq) or in a situation (when: When.X), with its source
 *   upgrades  buffs for this line alone (its multiplier / Crit. DMG from a sequence or inherent)
 *   seconds   how long the move it starts takes, measured from a recording
 *   icon      its in-combat button icon
 */`);
  out.push('export const Skill = {');
  const kinds = [...new Set(c.skills.map((s) => s.kind))];
  for (const k of kinds) {
    const skills = c.skills.filter((s) => s.kind === k);
    const rows = skills.flatMap((s) => s.rows.filter((r) => r.hits?.length).map((r) => ({ s, r })));
    if (!rows.length) continue;
    out.push(`  // ${k} · ${rows[0].s.name}`);
    for (const { r } of rows) {
      const key = rowKeyOf(c, k, r.label)!;
      out.push(`  ${key}: line('${k}', ${q(r.label)}, {`);
      out.push(`    ${lineData(c, k, r.label)},`);
      for (const f of hand[key] ?? []) out.push(`    ${f},`);
      out.push('  }),');
    }
  }
  out.push('};');
  return out.join('\n') + '\n';
}

/** Every line's `data` rewritten from the game data; the rest of the file as it was. Lines the data lost are left (the test reports them). */
export function refreshSkillData(c: Character, text: string) {
  return text.replace(/^( {2}\w+: line\('(\w+)', ('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"), \{\r?\n {4})data: \{.*\}(,)/gm, (all, head, kind, label, comma) => {
    const l = label.startsWith('"') ? JSON.parse(label) : label.slice(1, -1).replace(/\\'/g, "'");
    if (!c.skills.some((s) => s.kind === kind && s.rows.some((r) => r.label === l && r.hits?.length))) return all;
    return `${head}${lineData(c, kind, l)}${comma}`;
  });
}

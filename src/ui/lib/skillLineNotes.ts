// What the Skills tab shows under a damage line: its upgrades (sequence / inherent buffs for that line alone) and
// the changes to its numbers (resources, Concerto, Energy, Negative Status stacks), each with its source and value.
import data from '../../data/current';
import type { SkillKind } from '../../data/types';
import { collectEffects, modValue, resolveEffects } from '../../engine/effects';
import { resonator } from '../../engine/resonators';
import type { LineChange, SkillLine } from '../../engine/resonators/define';
import type { Build } from '../../engine/types';
import { ui } from '../../strings/en';

export interface LineNote {
  /** "S2 · Basic Attack - Iai multiplier +125%" */
  text: string;
  /** it counts for this build now (sequence reached, toggle on) */
  active: boolean;
}

export interface LineNotes {
  notes: LineNote[];
  /** the line's multiplier × this, from its active "multiplier +X%" upgrades (1 when none) */
  factor: number;
}

const amounts = (line: SkillLine, x: Partial<LineChange>, names: Map<string, string>) => {
  const out: string[] = [];
  for (const [k, v] of Object.entries(x.gains ?? {})) if (v) out.push(ui.lineGives(v as number, names.get(k) ?? k));
  for (const [k, v] of Object.entries(x.spends ?? {})) if (v) out.push(ui.lineCosts(v as number, names.get(k) ?? k));
  if (x.concerto) out.push(ui.lineGives(x.concerto, ui.concerto));
  if (x.energy) out.push(ui.lineGives(x.energy, ui.resonanceEnergy));
  if (x.spendConcerto) out.push(ui.lineCosts(x.spendConcerto, ui.concerto));
  if (x.inflicts && line.inflicts) out.push(ui.lineInflicts(x.inflicts.stacks, line.inflicts.status));
  return out.join(', ');
};

/** Notes for one damage line of the build's Resonator (none when the line isn't modelled). */
export function lineNotes(build: Build, characterName: string, kind: SkillKind, label: string): LineNotes {
  const r = resonator(characterName);
  const line = r?.skills?.find((l) => l.kind === kind && l.label === label);
  if (!line) return { notes: [], factor: 1 };
  const names = new Map((r!.resources ?? []).map((x) => [x.name, x.label]));
  const notes: LineNote[] = [];
  const base = amounts(line, line, names);
  if (base) notes.push({ text: base, active: true });
  for (const c of line.changes ?? []) {
    const what = amounts(line, c, names);
    if (!what) continue;
    notes.push({ text: `${c.source}${c.when ? ` (${ui.lineWhen(c.when)})` : ''} · ${what}`, active: (c.seq ?? 0) <= build.sequence });
  }
  // upgrades: their level in this build (sequence reached, toggle / stacks as set in the Buffs tab)
  const levels = new Map(resolveEffects(collectEffects(build, data), build.conditions).map((a) => [a.effect.id, a]));
  let multBonus = 0;
  for (const u of line.upgrades ?? []) {
    const a = levels.get(u.id);
    const active = !!a && a.level > 0;
    notes.push({ text: `${u.source} · ${u.text}`, active });
    if (active) for (const m of a.effect.mods) if (m.key === 'multBonus') multBonus += modValue(m, a.effect, a.level);
  }
  return { notes, factor: 1 + multBonus / 100 };
}

/** "79.31%*2+158.61%" with every percentage × factor. */
export const scaledMultiplier = (value: string, factor: number) =>
  value.replace(/(\d+(?:\.\d+)?)%/g, (_, n: string) => `${(Number(n) * factor).toFixed(2)}%`);

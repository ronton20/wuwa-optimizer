import { useMemo, useState } from 'react';
import data from '../../data/current';
import type { StatKey } from '../../data/types';
import { useMerge } from '../../cloud/sync';
import { diffLines, type Conflict, type DiffRow, type Side } from '../../state/merge';
import { STAT_LABEL, ui } from '../../strings/en';
import { Modal } from './kit';

const charName = (id: unknown) => data.characters.find((c) => c.id === id)?.name ?? String(id);
const statText = (o: { stat: StatKey; value: number }) => `${STAT_LABEL[o.stat] ?? o.stat} ${o.value}`;
const isStat = (v: unknown): v is { stat: StatKey; value: number } => !!v && typeof v === 'object' && 'stat' in v && 'value' in v && Object.keys(v).length === 2;

/** An item as "path: value" lines, ids shown as names, so two versions can be diffed line by line. */
function linesOf(v: unknown, path = ''): string[] {
  const key = path.split(/[.[]/).pop() ?? '';
  if (v === undefined) return [];
  if (isStat(v)) return [`${path}: ${statText(v)}`];
  if (key === 'weapon' && v && typeof v === 'object' && 'id' in v) {
    const w = v as { id: number; rank: number };
    return [`${path}: ${data.weapons.find((x) => x.id === w.id)?.name ?? w.id} R${w.rank}`];
  }
  if (Array.isArray(v)) {
    if (key === 'members') return [`${path}: ${v.map(charName).join(', ')}`];
    return v.length ? v.flatMap((x, i) => linesOf(x, `${path}[${i + 1}]`)) : [`${path}: —`];
  }
  if (v && typeof v === 'object') {
    return Object.keys(v).sort().flatMap((k) => linesOf((v as Record<string, unknown>)[k], path ? `${path}.${k}` : k));
  }
  const shown = key === 'characterId' || key === 'char' ? charName(v)
    : key === 'echoId' ? data.echoes.find((e) => e.id === v)?.name ?? v
    : key === 'setId' ? data.sonatas.find((s) => s.id === v)?.name ?? v
    : v;
  return [`${path}: ${shown}`];
}

const CONTEXT = 2;
type Shown = DiffRow | { fold: number; at: number };
/** Like git: long runs of unchanged lines fold away, keeping a couple of lines around each change. */
function folded(rows: DiffRow[], open: Set<number>): Shown[] {
  const out: Shown[] = [];
  for (let i = 0; i < rows.length;) {
    if (rows[i].changed) { out.push(rows[i++]); continue; }
    let j = i;
    while (j < rows.length && !rows[j].changed) j++;
    const head = i === 0 ? 0 : CONTEXT;
    const tail = j === rows.length ? 0 : CONTEXT;
    if (j - i > head + tail + 1 && !open.has(i)) {
      out.push(...rows.slice(i, i + head), { fold: j - i - head - tail, at: i }, ...rows.slice(j - tail, j));
    } else out.push(...rows.slice(i, j));
    i = j;
  }
  return out;
}

const titleOf = (c: Conflict) => {
  const x = (c.local ?? c.cloud) as { characterId?: number; name?: string; build?: { characterId: number }; echoId?: number };
  return c.kind === 'build' ? charName(x.characterId) : c.kind === 'saved' ? `${x.name} · ${charName(x.build?.characterId)}`
    : c.kind === 'echo' ? data.echoes.find((e) => e.id === x.echoId)?.name ?? c.key : x.name ?? c.key;
};

/** On sign-in: one conflict at a time, this browser on the left, the account on the right, like a git split diff. */
export function MergeDialog() {
  const { conflicts, done } = useMerge();
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<Record<string, Side>>({});
  const [unfolded, setUnfolded] = useState(new Set<number>());
  const c = conflicts[i];
  const rows = useMemo(() => (c ? diffLines(linesOf(c.local), linesOf(c.cloud)) : []), [c]);
  if (!conflicts.length || !done) return null;

  const finish = (p: Record<string, Side>) => { setI(0); setPicks({}); setUnfolded(new Set()); done(p); };
  const choose = (side: Side) => {
    const next = { ...picks, [c.key]: side };
    if (i + 1 < conflicts.length) { setPicks(next); setUnfolded(new Set()); setI(i + 1); } else finish(next);
  };
  const rest = (side: Side) => finish({ ...picks, ...Object.fromEntries(conflicts.slice(i).map((x) => [x.key, side])) });
  const btn = 'rounded-full border px-4 py-1.5 text-sm transition';

  return (
    <Modal open title={ui.mergeTitle} wide>
      <p className="mb-3 text-sm text-muted">{ui.mergeHint}</p>
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-lg">{titleOf(c)}</span>
        <span className="text-xs uppercase tracking-wider text-muted">{ui.mergeKind[c.kind]}</span>
        <span className="ml-auto text-xs text-muted tabular">{ui.mergeProgress(i + 1, conflicts.length)}</span>
      </div>
      {/* one scroll box for both sides, so they always scroll together */}
      <div className="max-h-[55vh] overflow-auto rounded-xl border border-white/10 bg-black/30 font-mono text-[0.6875rem] leading-5 scroll-thin">
        <div className="sticky top-0 z-10 grid grid-cols-2 border-b border-white/10 bg-night-900 font-sans text-xs uppercase tracking-wider text-muted">
          <span className="px-3 py-1.5">{ui.mergeLocal}</span>
          <span className="border-l border-white/10 px-3 py-1.5">{ui.mergeCloud}</span>
        </div>
        {folded(rows, unfolded).map((r, k) => 'fold' in r ? (
          <button key={k} onClick={() => setUnfolded(new Set(unfolded).add(r.at))}
            className="block w-full border-y border-white/5 bg-white/[0.03] px-3 text-center font-sans text-[0.6875rem] text-muted hover:text-ink">{ui.mergeFolded(r.fold)}</button>
        ) : (
          <div key={k} className="grid grid-cols-2">
            <span className={`whitespace-pre-wrap break-all px-3 ${r.changed ? (r.left === undefined ? 'bg-white/[0.03]' : 'bg-[#ff6b8b]/15 text-[#ffc2cf]') : 'text-muted'}`}>{r.left ?? ''}</span>
            <span className={`whitespace-pre-wrap break-all border-l border-white/10 px-3 ${r.changed ? (r.right === undefined ? 'bg-white/[0.03]' : 'bg-[#5fe3b8]/15 text-[#c4f5e4]') : 'text-muted'}`}>{r.right ?? ''}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={() => choose('local')} className={`${btn} border-[#ff6b8b]/50 hover:bg-[#ff6b8b]/15`}>{ui.keepLocal}</button>
        <button onClick={() => choose('cloud')} className={`${btn} border-[#5fe3b8]/50 hover:bg-[#5fe3b8]/15`}>{ui.keepCloud}</button>
        {conflicts.length - i > 1 && <>
          <button onClick={() => rest('local')} className="text-xs text-muted hover:text-ink">{ui.restLocal}</button>
          <button onClick={() => rest('cloud')} className="text-xs text-muted hover:text-ink">{ui.restCloud}</button>
        </>}
      </div>
    </Modal>
  );
}

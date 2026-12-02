import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import data from '../../../data/current';
import type { StatKey } from '../../../data/types';
import { applyCandidate, sameTwoPiece, type Candidate, type OptimizeOptions, type OptimizeResult, type SetPick } from '../../../engine/optimizer/optimizer';
import type { Rotation } from '../../../engine/rotation/sim';
import type { Build } from '../../../engine/types';
import { useBuilds } from '../../../state/buildStore';
import { STAT_LABEL, ui } from '../../../strings/en';
import { echoImg, img } from '../../lib/theme';
import { Bar, Button, CharacterAvatar, Chip, Label, SectionTitle, Segmented } from '../../components';
import { char } from './rotationUi';

const fmt = (n: number) => Math.round(n).toLocaleString();
const shortStat = (k: StatKey) => STAT_LABEL[k].replace(/ DMG Bonus$/, ' DMG').replace(/%$/, '');
const RANKS = ['R1', 'R2', 'R3', 'R4', 'R5'];
const PER_MEMBER = 3;
const o = ui.optimizer;

type Found = Candidate & { member: number };

/** Searches each member's weapon, sets, main echo and main stats for the team's rotation DPS; one ranked list for the team. */
export function OptimizeTab({ members, builds, rotation, dps }: { members: number[]; builds: Record<number, Build>; rotation: Rotation; dps: number }) {
  const update = useBuilds((s) => s.update);
  const [weapons, setWeapons] = useState<OptimizeOptions['weapons']>('all');
  // usual ranks: 5★ weapons pulled once, 4★ ones refined to R5
  const [rank5, setRank5] = useState(1);
  const [rank4, setRank4] = useState(5);
  const [sets, setSets] = useState<OptimizeOptions['sets']>('all');
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ best: Found[]; evaluated: number } | null>(null);
  // gains are measured against the DPS this screen shows (a member with no saved build counts as no gear for teammates there)
  const [now, setNow] = useState(dps);
  const [applied, setApplied] = useState<number | null>(null);
  const workers = useRef<Worker[]>([]);
  const stop = () => { workers.current.forEach((w) => w.terminate()); workers.current = []; };
  useEffect(() => stop, []);

  const run = () => {
    stop();
    const opts: OptimizeOptions = { weapons, rank5, rank4, sets };
    const done = new Map<number, OptimizeResult>();
    const share = new Map<number, number>();
    setProgress(0); setResult(null); setApplied(null); setNow(dps);
    workers.current = members.map((member) => {
      const w = new Worker(new URL('../../../engine/optimizer/optimizer.worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e) => {
        if (e.data.type === 'progress') { share.set(member, e.data.done / e.data.total); setProgress([...share.values()].reduce((a, b) => a + b, 0) / members.length); return; }
        done.set(member, e.data.result);
        w.terminate();
        if (done.size < members.length) return;
        // each member's best few, so the carry doesn't push everyone else off the list
        const all = [...done].flatMap(([m, r]) => r.best.slice(0, PER_MEMBER).map((c) => ({ ...c, member: m })));
        setResult({ best: all.sort((a, b) => b.value - a.value), evaluated: [...done.values()].reduce((a, r) => a + r.evaluated, 0) });
        setProgress(null);
      };
      w.postMessage({ member, builds, rotation, opts });
      return w;
    });
  };

  if (!rotation.steps.length) return <p className="text-sm text-muted">{o.needRotation}</p>;
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">{o.intro(rotation.name)}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={o.weapons}>
          <Segmented options={o.weaponChoices} value={['all', 'five', 'mine'].indexOf(weapons)} onChange={(i) => setWeapons((['all', 'five', 'mine'] as const)[i])} label="optimize-weapons" />
        </Field>
        <Field label={o.sets}>
          <Segmented options={o.setChoices} value={sets === 'all' ? 0 : 1} onChange={(i) => setSets(i ? 'mine' : 'all')} label="optimize-sets" />
        </Field>
        <Field label={o.rank5}>
          <Segmented options={RANKS} value={rank5 - 1} onChange={(i) => setRank5(i + 1)} label="optimize-rank5" />
        </Field>
        <Field label={o.rank4}>
          <Segmented options={RANKS} value={rank4 - 1} onChange={(i) => setRank4(i + 1)} label="optimize-rank4" />
        </Field>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="primary" size="lg" onClick={run} disabled={progress !== null} className="!px-6">
          {progress !== null ? o.running : result ? o.again : o.run}
        </Button>
        {progress !== null && (
          <div className="flex-1" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
            <Bar value={progress} className="h-1.5 rounded-full bg-white/10" />
          </div>
        )}
        {result && progress === null && <span className="text-xs text-muted">{o.tried(result.evaluated)}</span>}
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <SectionTitle right={<span className="text-xs text-muted">{o.now(fmt(now))}</span>}>{o.best}</SectionTitle>
            {applied !== null && <p className="mb-2 text-xs text-gold-soft">{o.stale}</p>}
            <ol className="space-y-2">
              {result.best.map((c, i) => (
                <ResultCard key={i} rank={i + 1} c={c} current={now} applied={applied === i}
                  onApply={() => { update(c.member, (b) => applyCandidate(b, data, c)); setApplied(i); }} />
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="text-sm">
      <Label className="mb-1">{label}</Label>
      {children}
    </div>
  );
}

function ResultCard({ rank, c, current, applied, onApply }: { rank: number; c: Found; current: number; applied: boolean; onApply: () => void }) {
  const weapon = data.weapons.find((w) => w.id === c.weapon.id)!;
  const echo = data.echoes.find((e) => e.id === c.mainEchoId)!;
  const set = (id: number) => data.sonatas.find((s) => s.id === id)!;
  const delta = current > 0 ? (c.value / current - 1) * 100 : 0;
  // a 2-piece names the sets that give the same bonus
  const named = (p: SetPick) => (p.n === 2 ? [p.id, ...sameTwoPiece(data, p.id)] : [p.id]).map((id) => set(id).name).join(' / ');
  const [first, ...rest] = c.sets;
  return (
    <li className="rounded-xl border border-white/10 bg-black/25 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display text-lg text-muted">#{rank}</span>
        <CharacterAvatar id={c.member} className="h-8 w-8" />
        <span className="text-sm">{char(c.member).name}</span>
        <span className="tabular font-display text-xl text-gold">{o.dps(fmt(c.value))}</span>
        <span className={`tabular text-sm ${delta >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{delta >= 0 ? '+' : ''}{delta.toFixed(1)}%</span>
        <div className="flex-1" />
        <Chip selected={applied} disabled={applied} onClick={onApply} className="px-4 py-1">{applied ? o.applied : o.apply}</Chip>
      </div>
      <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
        <Thing icon={img(`weapon:${weapon.id}`)} title={`${weapon.name} R${c.weapon.rank}`} sub={`${weapon.rarity}★ ${weapon.type}`} />
        <Thing icon={echoImg(echo.id)} title={echo.name.replace(/^Phantom:\s*/, '')}
          sub={c.alsoEchoes?.length ? o.mainEchoOr(echo.cost, c.alsoEchoes.map((id) => data.echoes.find((e) => e.id === id)!.name).join(' / ')) : o.mainEcho(echo.cost)} />
        <Thing icon={img(`sonata:${first.id}`)} title={o.setPieces(named(first), first.n)}
          sub={rest.map((p) => `+ ${o.setPieces(named(p), p.n)}`).join(' ')} />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        {c.mains.map((m, i) => (
          <span key={i} className="rounded-md bg-white/5 px-2 py-0.5"><span className="text-muted">{c.costs[i]} · </span>{shortStat(m)}</span>
        ))}
      </div>
    </li>
  );
}

function Thing({ icon, title, sub }: { icon?: string; title: string; sub: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {icon ? <img src={icon} alt="" className="h-9 w-9 shrink-0 rounded-md object-cover" /> : <span className="h-9 w-9 shrink-0 rounded-md bg-white/5" />}
      <div className="min-w-0">
        <div className="truncate">{title}</div>
        {sub && <div className="truncate text-xs text-muted">{sub}</div>}
      </div>
    </div>
  );
}

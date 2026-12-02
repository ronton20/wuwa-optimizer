import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../data/current';
import type { Echo, StatKey } from '../../data/types';
import type { EchoPiece } from '../../engine/types';
import { useBuild, useBuilds } from '../../state/buildStore';
import { Modal, PlusMinus, RichText, SectionTitle } from '../components/kit';
import { echoImg, img } from '../theme';
import { STAT_LABEL, ui } from '../../strings/en';
import { computeDamage, echoScores, rollValues, statWeights, type EchoScore, type StatWeight } from '../../engine';
import { EchoScoreBadge } from '../components/EchoScoreBadge';
import { IconSelect } from '../components/IconSelect';
import { rollColor, rollTitle } from '../rollQuality';

type Weights = Record<string, StatWeight>;

const MAX_COST = 12;
const SLOTS = 5;
const FLAT = new Set<StatKey>(['atk', 'hp', 'def']);
const fmt = (stat: StatKey, v: number) => (FLAT.has(stat) ? `${v}` : `${v.toFixed(1)}%`);
const echoById = (id: number) => data.echoes.find((e) => e.id === id);
const costOf = (p?: EchoPiece) => (p ? echoById(p.echoId)?.cost ?? 0 : 0);
const SETS_BY_NAME = [...data.sonatas].sort((a, b) => a.name.localeCompare(b.name));

/** New piece for an echo: keeps the old set/main/subs where they still fit. */
function pieceFor(echo: Echo, prev?: EchoPiece): EchoPiece {
  const mains = data.echoStats.main[String(echo.cost) as '1' | '3' | '4'];
  return {
    echoId: echo.id,
    setId: prev && echo.sets.includes(prev.setId) ? prev.setId : echo.sets[0],
    main: prev && mains.some((m) => m.stat === prev.main.stat) ? mains.find((m) => m.stat === prev.main.stat)! : mains[0],
    subs: prev?.subs ?? [],
  };
}

/** Like the in-game echo menu: equipped echoes | the echo list | the Resonator | the selected echo. */
export function EchoesTab({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const update = useBuilds((s) => s.update);
  const c = data.characters.find((x) => x.id === characterId)!;
  const [slot, setSlot] = useState(0);
  const slots: (EchoPiece | undefined)[] = Array.from({ length: SLOTS }, (_, i) => build.echoes[i] ?? undefined);
  const total = slots.reduce((a, p) => a + costOf(p), 0);
  const weights = useMemo(() => statWeights(build, data), [build]);
  const scores = useMemo(() => echoScores(build, data), [build]);
  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);
  const pieces = build.echoes.filter((p): p is EchoPiece => Boolean(p));

  const setPiece = (i: number, p: EchoPiece | undefined) =>
    update(characterId, (b) => {
      const next: (EchoPiece | null)[] = Array.from({ length: SLOTS }, (_, k) => b.echoes[k] ?? null);
      next[i] = p ?? null;
      // slots keep their position; trailing empty slots are dropped
      while (next.length && !next[next.length - 1]) next.pop();
      return { ...b, echoes: next };
    });
  const makeMain = (i: number) =>
    update(characterId, (b) => {
      const e = [...b.echoes];
      [e[0], e[i]] = [e[i], e[0]];
      return { ...b, echoes: e };
    });

  return (
    // wide screens: the tab fits the window; the list, the strip and the echo's texts scroll inside
    <div className="grid gap-5 xl:h-full xl:grid-cols-[88px_minmax(0,1fr)_400px] xl:grid-rows-[minmax(0,1fr)_auto] 2xl:grid-cols-[88px_minmax(0,1fr)_minmax(0,0.7fr)_400px]">
        {/* equipped: cost, then the five slots */}
        <div className="flex items-start gap-3 xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:min-h-0 xl:flex-col xl:items-center xl:overflow-y-auto scroll-thin">
          <div className="shrink-0 rounded-xl border border-white/10 bg-black/30 px-3 py-1.5 text-center">
            <div className="text-[10px] uppercase tracking-widest text-muted">{ui.cost}</div>
            <div className={`font-display text-lg leading-tight ${total > MAX_COST ? 'text-fusion' : 'text-gold'}`}>{total}/{MAX_COST}</div>
          </div>
          <div className="flex flex-wrap gap-3 xl:flex-col">
            {slots.map((p, i) => {
              const e = p && echoById(p.echoId);
              const src = p && echoImg(p.echoId);
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                <button onClick={() => setSlot(i)} aria-pressed={slot === i} aria-label={i === 0 ? ui.mainEcho : ui.echoN(i + 1)} title={e?.name}
                  className={`relative h-16 w-16 rounded-full border-2 bg-black/40 transition ${slot === i ? 'border-[var(--accent)] shadow-[0_0_16px_var(--accent)]' : 'border-white/15 hover:border-white/40'}`}>
                  <span className="absolute inset-0 overflow-hidden rounded-full">
                    {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-2xl text-muted"><PlusMinus /></span>}
                  </span>
                  {e && <span className="absolute -bottom-1 -right-1 rounded border border-gold/40 bg-night-900 px-1 text-[10px] font-semibold text-gold">{e.cost}</span>}
                  {p && img(`sonata:${p.setId}`) && <img src={img(`sonata:${p.setId}`)} alt="" className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-night-900" />}
                  {i === 0 && <span className="absolute -left-1 -top-1 rounded bg-gold/90 px-1 text-[9px] font-semibold uppercase text-night-900">{ui.mainTag}</span>}
                </button>
                {scores[i] ? <EchoScoreBadge s={scores[i]!} solid /> : <span className="h-4" />}
                </div>
              );
            })}
          </div>
        </div>

        <EchoList costLeft={MAX_COST - total + costOf(slots[slot])} current={slots[slot]?.echoId}
          onPick={(e) => setPiece(slot, pieceFor(e, slots[slot]))} />

        {/* the Resonator, like the game's model */}
        <div className="relative hidden 2xl:col-start-3 2xl:row-start-1 2xl:block">
          {art && <img src={art} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-contain object-top opacity-70 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />}
        </div>

        <div className="xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:min-h-0 2xl:col-start-4">
        <EchoPanel key={slot} index={slot} piece={slots[slot]} pieces={pieces} owner={c.name} weights={weights} score={scores[slot] ?? null}
          onChange={(p) => setPiece(slot, p)}
          onMakeMain={slot > 0 && slots[slot] ? () => { makeMain(slot); setSlot(0); } : undefined} />
        </div>

        <div className="xl:col-start-2 xl:row-start-2 2xl:col-span-2">
          <RollValues characterId={characterId} />
        </div>
    </div>
  );
}

/** Every echo in the game, filtered like the in-game list; clicking one puts it in the selected slot.
 *  shortcut: the first tile ("+") is a placeholder until the echo bank (plan step 3) lets players add their own echoes. */
function EchoList({ costLeft, current, onPick }: { costLeft: number; current?: number; onPick: (e: Echo) => void }) {
  const [q, setQ] = useState('');
  const [cost, setCost] = useState<0 | 1 | 3 | 4>(0);
  const [setId, setSetId] = useState(0);
  const [adding, setAdding] = useState(false);
  const list = useMemo(() => data.echoes.filter((e) =>
    (!cost || e.cost === cost) && (!setId || e.sets.includes(setId)) && e.name.toLowerCase().includes(q.toLowerCase()) && e.sets.length,
  ), [q, cost, setId]);

  return (
    <div className="flex min-w-0 flex-col xl:col-start-2 xl:row-start-1 xl:min-h-0">
      <div role="tablist" aria-label={ui.cost} className="mb-2 flex gap-1 border-b border-white/10">
        {([0, 1, 3, 4] as const).map((k) => (
          <button key={k} role="tab" aria-selected={cost === k} onClick={() => setCost(k)}
            className={`relative px-4 py-2 font-display text-sm transition-colors ${cost === k ? 'text-ink' : 'text-muted hover:text-ink'}`}>
            {k ? ui.costN(k) : ui.allFilter}
            {cost === k && <motion.span layoutId="echo-cost-tab" className="absolute inset-x-2 bottom-0 h-0.5 bg-[var(--accent)]" />}
          </button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.echoSearch} aria-label={ui.echoSearch}
          className="min-w-40 flex-1 rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 text-sm outline-none focus:border-[var(--accent)]" />
        <IconSelect ariaLabel={ui.allSets} className="min-w-52" searchable value={String(setId)}
          options={[{ value: '0', label: ui.allSets }, ...SETS_BY_NAME.map((s) => ({ value: String(s.id), label: s.name, icon: img(`sonata:${s.id}`) }))]}
          onChange={(v) => setSetId(Number(v))} />
      </div>
      <ul className="grid max-h-[560px] content-start grid-cols-4 xl:max-h-none xl:min-h-0 xl:flex-1 gap-2 overflow-y-auto pr-1 scroll-thin sm:grid-cols-6 xl:grid-cols-4 2xl:grid-cols-5">
        <li>
          <button onClick={() => setAdding(true)} aria-label={ui.addEcho} title={ui.addEcho}
            className="flex aspect-square w-full items-center justify-center rounded-lg border-2 border-dashed border-white/20 text-3xl text-muted transition hover:border-gold hover:text-gold"><PlusMinus /></button>
        </li>
        {list.map((e) => {
          const tooMuch = e.cost > costLeft;
          return (
            <motion.li key={e.id} layout>
              <button disabled={tooMuch} onClick={() => onPick(e)} title={tooMuch ? ui.notEnoughCost(costLeft) : e.name} aria-pressed={e.id === current}
                className={`relative block w-full overflow-hidden rounded-lg border bg-gradient-to-b from-white/5 to-black/40 transition hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-30 ${e.id === current ? 'border-[var(--accent)]' : 'border-white/10'}`}>
                {echoImg(e.id) ? <img src={echoImg(e.id)} alt="" loading="lazy" className="aspect-square w-full object-cover" /> : <div className="aspect-square" />}
                <span className="absolute bottom-1 right-1 rounded border border-gold/40 bg-night-900/90 px-1 text-[10px] font-semibold text-gold">{e.cost}</span>
                <span className="absolute bottom-1 left-1 flex gap-0.5">
                  {e.sets.slice(0, 3).map((id) => img(`sonata:${id}`) && <img key={id} src={img(`sonata:${id}`)} alt="" className="h-4 w-4 rounded-full bg-night-900/90" />)}
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>
      <Modal open={adding} onClose={() => setAdding(false)} title={ui.addEcho}>
        <p className="text-sm text-muted">{ui.echoBankSoon}</p>
      </Modal>
    </div>
  );
}

/** The selected slot's echo: name, sets (icons), main stat, substats, skill, set effect, and what to do with it. */
function EchoPanel({ index, piece, pieces, owner, weights, score, onChange, onMakeMain }: {
  index: number; piece?: EchoPiece; pieces: EchoPiece[]; owner: string; weights: Weights; score: EchoScore | null;
  onChange: (p?: EchoPiece) => void; onMakeMain?: () => void;
}) {
  const echo = piece && echoById(piece.echoId);
  if (!piece || !echo) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed xl:h-full border-white/15 p-6 text-center text-sm text-muted">{ui.pickEchoHint}</div>
    );
  }
  const cost = String(echo.cost) as '1' | '3' | '4';
  const mains = data.echoStats.main[cost];
  const fixed = data.echoStats.fixed[cost];
  const rolls = data.echoStats.subRolls;
  const subKeys = Object.keys(rolls) as StatKey[];
  const subs = [...piece.subs, ...Array(5 - piece.subs.length).fill(null)] as ({ stat: StatKey; value: number } | null)[];
  const setSub = (i: number, v: { stat: StatKey; value: number } | null) => {
    const next = [...subs];
    next[i] = v;
    onChange({ ...piece, subs: next.filter(Boolean) as { stat: StatKey; value: number }[] });
  };
  const set = data.sonatas.find((s) => s.id === piece.setId);
  // set pieces count once per distinct echo, like the game
  const setCount = new Set(pieces.filter((p) => p.setId === piece.setId).map((p) => p.echoId)).size;

  return (
    <div className="flex flex-col rounded-xl border border-white/10 bg-black/35 p-4 xl:h-full">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-xs uppercase tracking-wider text-muted">{index === 0 ? ui.mainEcho : ui.echoN(index + 1)}</div>
          <div className="font-display text-xl leading-tight">{echo.name}</div>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted">
            <span className="rounded border border-gold/40 px-1 font-semibold text-gold">{ui.costN(echo.cost)}</span>
            <span>+25</span>
          </div>
        </div>
        {/* which set this echo counts for */}
        <div role="radiogroup" aria-label={ui.sonataSet} className="flex flex-wrap justify-end gap-1">
          {echo.sets.map((id) => {
            const s = data.sonatas.find((x) => x.id === id);
            const on = piece.setId === id;
            return (
              <button key={id} role="radio" aria-checked={on} aria-label={s?.name} title={s?.name} disabled={echo.sets.length === 1}
                onClick={() => onChange({ ...piece, setId: id })}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${on ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_25%,transparent)] shadow-[0_0_10px_var(--accent)]' : 'border-white/10 opacity-50 hover:opacity-100'}`}>
                {img(`sonata:${id}`) ? <img src={img(`sonata:${id}`)} alt="" className="h-6 w-6" /> : <span className="text-[10px]">{s?.name[0]}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <IconSelect ariaLabel={ui.mainStat} className="w-full" value={piece.main.stat}
          options={mains.map((m) => ({ value: m.stat, label: STAT_LABEL[m.stat], hint: fmt(m.stat, m.value), tone: weights[m.stat] }))}
          onChange={(v) => onChange({ ...piece, main: mains.find((m) => m.stat === v)! })} />
        <div className="flex justify-between rounded-lg bg-white/5 px-3 py-1.5 text-sm">
          <span>{STAT_LABEL[fixed.stat]}</span><span className="tabular">{fmt(fixed.stat, fixed.value)}</span>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 text-xs uppercase tracking-wider text-muted">{ui.substats}</div>
        <ul className="space-y-1.5">
          {subs.map((s, i) => {
            const used = new Set(subs.filter((x, k) => x && k !== i).map((x) => x!.stat));
            return (
              <li key={i} className="flex gap-2">
                <IconSelect ariaLabel={`${ui.substats} ${i + 1}`} className="min-w-0 flex-1" value={s?.stat ?? ''} placeholder={ui.emptySub}
                  options={[{ value: '', label: ui.emptySub }, ...subKeys.map((k) => ({ value: k, label: `${STAT_LABEL[k]}${FLAT.has(k) ? ui.flatSuffix : ''}`, tone: weights[k], disabled: used.has(k), hint: used.has(k) ? ui.inUse : undefined }))]}
                  onChange={(v) => setSub(i, v ? { stat: v as StatKey, value: rolls[v as StatKey]![0] } : null)} />
                <select disabled={!s} value={s?.value ?? ''} onChange={(e) => s && setSub(i, { ...s, value: Number(e.target.value) })} aria-label={`${ui.substats} ${i + 1} value`}
                  title={s ? rollTitle(s.stat, s.value) : undefined} style={s ? { color: rollColor(s.stat, s.value), borderColor: rollColor(s.stat, s.value) + '66' } : undefined}
                  className="tabular w-24 rounded-lg border border-white/10 bg-night-900 px-2 py-1.5 text-right text-sm font-semibold disabled:opacity-40">
                  {s && rolls[s.stat]!.map((v) => <option key={v} value={v} style={{ color: rollColor(s.stat, v) }}>{fmt(s.stat, v)}</option>)}
                </select>
              </li>
            );
          })}
        </ul>
      </div>

      {score && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted" title={ui.echoScoreHint}>
          {ui.score} <EchoScoreBadge s={score} size="lg" />
        </div>
      )}

      <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1 scroll-thin [scrollbar-gutter:stable]">
        {echo.skill.description && (
          <Section title={ui.echoSkill} note={index !== 0 ? ui.echoSkillMainOnly : undefined}>
            <RichText text={echo.skill.description} className={`text-sm ${index === 0 ? 'text-ink' : 'text-muted'}`} />
          </Section>
        )}
        {set && (
          <Section title={ui.sonataEffect} open>
            {set.effects.map((e) => {
              const on = setCount >= e.pieces;
              return (
                <div key={e.pieces} className="mt-2 text-sm first:mt-0">
                  <span className={`font-semibold ${on ? 'text-aero' : 'text-muted'}`}>{set.name} ({Math.min(setCount, e.pieces)}/{e.pieces})</span>
                  <RichText text={e.description} className={`block text-xs ${on ? 'text-ink' : 'text-muted'}`} />
                </div>
              );
            })}
          </Section>
        )}
      </div>

      <div className="mt-4 text-xs text-muted">{ui.equippedBy(owner)}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={onMakeMain} disabled={!onMakeMain} className="rounded-lg border border-white/15 py-2 text-sm hover:border-gold disabled:opacity-30">{ui.makeMain}</button>
        <button onClick={() => onChange(undefined)} className="rounded-lg border border-white/15 py-2 text-sm hover:border-fusion hover:text-fusion">{ui.unequip}</button>
      </div>
    </div>
  );
}

/** A heading that opens and closes its text. */
function Section({ title, note, open: initial = false, children }: { title: string; note?: string; open?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="rounded-lg bg-white/[0.03]">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs uppercase tracking-wider text-muted hover:text-ink">
        <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.18 }} className="inline-block">›</motion.span>
        <span className="flex-1">{title}</span>
        {note && <span className="normal-case tracking-normal">{note}</span>}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-2 pb-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** "+1 roll of X = +Y%" on the strongest hit, best first: which substat to chase next. */
function RollValues({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const { row, values } = useMemo(() => {
    const hits = computeDamage(build, data, { noBreakdown: true }).hits;
    const sums = new Map<string, number>();
    for (const h of hits) sums.set(h.row.label, (sums.get(h.row.label) ?? 0) + h.avg * h.count);
    const row = [...sums].sort((a, b) => b[1] - a[1])[0]?.[0];
    return { row, values: row ? rollValues(build, data, row) : [] };
  }, [build]);
  if (!row) return null;
  const best = Math.max(...values.map((v) => v.gainPct), 0.0001);
  const shown = values.filter((v) => v.gainPct > 0.005 || v.capped);
  return (
    <div>
      <SectionTitle>{ui.rollTitle}</SectionTitle>
      <p className="mb-2 text-xs text-muted">{ui.rollHint(row.replace(/ DMG$/, ''))}</p>
      <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {shown.map((v) => (
          <li key={v.stat} className="flex items-center gap-3 text-sm">
            <span className="w-52 shrink-0 truncate" title={STAT_LABEL[v.stat]}>{STAT_LABEL[v.stat].replace('Resonance ', '')} <span className="text-xs text-muted">+{fmt(v.stat, v.roll)}</span></span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
              <motion.span className="block h-full rounded-full bg-[var(--accent)]" initial={false} animate={{ width: `${(v.gainPct / best) * 100}%` }} transition={{ duration: 0.35 }} />
            </span>
            <span className="tabular w-16 text-right text-gold-soft">{v.capped ? <span className="text-xs text-muted">{ui.capped}</span> : `+${v.gainPct.toFixed(2)}%`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

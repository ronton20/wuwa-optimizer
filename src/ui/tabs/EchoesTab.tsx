import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../data/current';
import type { Echo, StatKey } from '../../data/types';
import type { EchoPiece } from '../../engine/types';
import { useBuild, useBuilds, type EchoSource } from '../../state/buildStore';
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

/** New piece for an echo: its first set and main stat, no substats (keeps the old ones where they fit, given `prev`). */
function pieceFor(echo: Echo, prev?: EchoPiece): EchoPiece {
  const mains = data.echoStats.main[String(echo.cost) as '1' | '3' | '4'];
  return {
    echoId: echo.id,
    setId: prev && echo.sets.includes(prev.setId) ? prev.setId : echo.sets[0],
    main: prev && mains.some((m) => m.stat === prev.main.stat) ? mains.find((m) => m.stat === prev.main.stat)! : mains[0],
    subs: prev?.subs ?? [],
  };
}

/** drag an echo from your echoes onto a slot to equip it */
const DRAG_TYPE = 'application/x-wuwa-echo';

/** Start dragging an echo: its key in the drag data, and a round icon (like a slot) under the pointer. */
function startDrag(ev: React.DragEvent, key: string, echoId: number) {
  ev.dataTransfer.setData(DRAG_TYPE, key);
  ev.dataTransfer.effectAllowed = 'move';
  const src = echoImg(echoId);
  if (!src) return;
  const ghost = document.createElement('div');
  ghost.style.cssText = 'position:fixed;top:-200px;left:-200px;width:64px;height:64px;border-radius:9999px;overflow:hidden;border:2px solid var(--color-gold);background:#0b1020';
  const pic = document.createElement('img');
  pic.src = src;
  pic.style.cssText = 'width:100%;height:100%;object-fit:cover';
  ghost.appendChild(pic);
  document.body.appendChild(ghost);
  ev.dataTransfer.setDragImage(ghost, 32, 32);
  // the browser copies the drag image right away
  setTimeout(() => ghost.remove());
}

/** An echo in the inventory: a spare one in the bank, or one another build wears. */
type Item = { key: string; piece: EchoPiece; from: EchoSource; owner?: number };

/** Like the in-game echo menu: equipped echoes | your echoes (the bank) | the Resonator | the selected echo. */
export function EchoesTab({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const update = useBuilds((s) => s.update);
  const equip = useBuilds((s) => s.equip);
  const unequip = useBuilds((s) => s.unequip);
  const addToBank = useBuilds((s) => s.addToBank);
  const editBankEcho = useBuilds((s) => s.editBankEcho);
  const discardEcho = useBuilds((s) => s.discardEcho);
  const bank = useBuilds((s) => s.bank);
  const builds = useBuilds((s) => s.builds);
  // a shared build being looked at isn't the user's: it can't take echoes from their inventory
  const shared = useBuilds((s) => s.shared?.characterId === characterId);
  const c = data.characters.find((x) => x.id === characterId)!;
  const [slot, setSlot] = useState(0);
  const [pickedKey, setPicked] = useState<string | null>(null);
  const [dropOn, setDropOn] = useState<number | null>(null);
  const slots: (EchoPiece | undefined)[] = Array.from({ length: SLOTS }, (_, i) => build.echoes[i] ?? undefined);
  const total = slots.reduce((a, p) => a + costOf(p), 0);
  const weights = useMemo(() => statWeights(build, data), [build]);
  const scores = useMemo(() => echoScores(build, data), [build]);
  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);
  const pieces = build.echoes.filter((p): p is EchoPiece => Boolean(p));
  const costLeft = MAX_COST - total + costOf(slots[slot]);

  const items = useMemo<Item[]>(() => [
    ...bank.map((e) => ({ key: `b:${e.id}`, piece: e, from: { bank: e.id } })),
    ...Object.values(builds).filter((b) => b.characterId !== characterId).flatMap((b) => b.echoes.flatMap((p, i) => (p
      ? [{ key: `c:${b.characterId}:${i}`, piece: p, from: { char: b.characterId, slot: i }, owner: b.characterId }] : []))),
  ], [bank, builds, characterId]);
  const picked = items.find((x) => x.key === pickedKey);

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
  /** equip a dragged echo into slot i, when its cost fits */
  const drop = (i: number, key: string) => {
    const x = items.find((it) => it.key === key);
    if (!x || shared || costOf(x.piece) > MAX_COST - total + costOf(slots[i])) return;
    equip(characterId, i, x.from);
    setSlot(i);
    setPicked(null);
  };
  const nameOf = (id: number) => data.characters.find((x) => x.id === id)?.name ?? '';
  const slotName = (i: number) => (i === 0 ? ui.mainEcho : ui.echoN(i + 1));

  const panel = picked ? (() => {
    const tooMuch = costOf(picked.piece) > costLeft;
    const from = picked.from;
    return (
      <EchoPanel key={picked.key} heading={picked.owner ? ui.echoOf(nameOf(picked.owner)) : ui.spareEcho} main={false} piece={picked.piece} pieces={pieces} weights={weights} score={null}
        where={picked.owner ? ui.equippedBy(nameOf(picked.owner)) : ui.inBank}
        onChange={(p) => ('bank' in from ? editBankEcho(from.bank, p)
          : 'char' in from ? update(from.char, (b) => ({ ...b, echoes: b.echoes.map((x, k) => (k === from.slot ? p : x)) })) : undefined)}
        actions={[
          { label: ui.equipTo(slotName(slot)), title: shared ? ui.sharedNoBank : tooMuch ? ui.notEnoughCost(costLeft) : undefined,
            onClick: shared || tooMuch ? undefined : () => { equip(characterId, slot, from); setPicked(null); } },
          ...('bank' in from ? [{ label: ui.deleteEcho, danger: true, onClick: () => { discardEcho(from.bank); setPicked(null); } }] : []),
        ]} />
    );
  })() : (
    <EchoPanel key={slot} heading={slotName(slot)} main={slot === 0} where={ui.equippedBy(c.name)} piece={slots[slot]} pieces={pieces} weights={weights} score={scores[slot] ?? null}
      onChange={(p) => setPiece(slot, p)}
      actions={[
        { label: ui.makeMain, onClick: slot > 0 && slots[slot] ? () => { makeMain(slot); setSlot(0); } : undefined },
        { label: ui.unequip, danger: true, title: ui.unequipHint, onClick: !slots[slot] ? undefined : shared ? () => setPiece(slot, undefined) : () => unequip(characterId, slot) },
      ]} />
  );

  return (
    // wide screens: the tab fills the workbench; the list, the strip and the echo's texts scroll inside
    <div className="grid gap-4 xl:h-full xl:grid-cols-[5.5rem_minmax(0,1fr)_25rem] xl:grid-rows-[minmax(0,1fr)_auto] 2xl:grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,0.7fr)_25rem]">
        {/* equipped: cost, then the five slots */}
        <div className="flex items-start gap-3 xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:min-h-0 xl:flex-col xl:items-center xl:overflow-y-auto scroll-thin">
          <div className="shrink-0 rounded-xl border border-white/10 bg-black/30 px-3 py-1.5 text-center">
            <div className="text-[0.625rem] uppercase tracking-widest text-muted">{ui.cost}</div>
            <div className={`font-display text-lg leading-tight ${total > MAX_COST ? 'text-fusion' : 'text-gold'}`}>{total}/{MAX_COST}</div>
          </div>
          <div className="flex flex-wrap gap-3 xl:flex-col xl:gap-2">
            {slots.map((p, i) => {
              const e = p && echoById(p.echoId);
              const src = p && echoImg(p.echoId);
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                <button onClick={() => { setSlot(i); setPicked(null); }} aria-pressed={slot === i} aria-label={slotName(i)} title={e?.name}
                  onDragOver={(ev) => { if (ev.dataTransfer.types.includes(DRAG_TYPE)) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; setDropOn(i); } }}
                  onDragLeave={() => setDropOn(null)}
                  onDrop={(ev) => { ev.preventDefault(); setDropOn(null); drop(i, ev.dataTransfer.getData(DRAG_TYPE)); }}
                  className={`relative h-16 w-16 rounded-full border-2 xl:h-14 xl:w-14 bg-black/40 transition ${dropOn === i ? 'scale-110 border-gold shadow-[0_0_16px_var(--color-gold)]' : slot === i ? 'border-[var(--accent)] shadow-[0_0_16px_var(--accent)]' : 'border-white/15 hover:border-white/40'}`}>
                  <span className="absolute inset-0 overflow-hidden rounded-full">
                    {src ? <img src={src} alt="" draggable={false} className="pointer-events-none h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-2xl text-muted"><PlusMinus /></span>}
                  </span>
                  {e && <span className="absolute -bottom-1 -right-1 rounded border border-gold/40 bg-night-900 px-1 text-[0.625rem] font-semibold text-gold">{e.cost}</span>}
                  {p && img(`sonata:${p.setId}`) && <img src={img(`sonata:${p.setId}`)} alt="" className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-night-900" />}
                  {i === 0 && <span className="absolute -left-1 -top-1 rounded bg-gold/90 px-1 text-[0.5625rem] font-semibold uppercase text-night-900">{ui.mainTag}</span>}
                </button>
                {scores[i] ? <EchoScoreBadge s={scores[i]!} solid /> : <span className="h-4" />}
                </div>
              );
            })}
          </div>
        </div>

        <EchoList items={items} picked={pickedKey} onPick={setPicked} nameOf={nameOf}
          onAdd={(e) => { addToBank([pieceFor(e)]); setPicked(`b:${useBuilds.getState().bank.at(-1)!.id}`); }} />

        {/* the Resonator, like the game's model */}
        <div className="relative hidden 2xl:col-start-3 2xl:row-start-1 2xl:block">
          {art && <img src={art} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-contain object-top opacity-70 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />}
        </div>

        <div className="xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:min-h-0 2xl:col-start-4">
          {panel}
        </div>

        <div className="xl:col-start-2 xl:row-start-2 2xl:col-span-2">
          <RollValues characterId={characterId} />
        </div>
    </div>
  );
}

/** Cost tabs, search and set filter, shared by your echoes and the catalogue. */
function useEchoFilter() {
  const [q, setQ] = useState('');
  const [cost, setCost] = useState<0 | 1 | 3 | 4>(0);
  const [setId, setSetId] = useState(0);
  const keep = (e: Echo, set?: number) => (!cost || e.cost === cost) && (!setId || (set !== undefined ? set === setId : e.sets.includes(setId))) && e.name.toLowerCase().includes(q.toLowerCase());
  const bar = (
    <>
      <div role="tablist" aria-label={ui.cost} className="mb-2 flex gap-1 border-b border-white/10">
        {([0, 1, 3, 4] as const).map((k) => (
          <button key={k} role="tab" aria-selected={cost === k} onClick={() => setCost(k)}
            className={`relative px-4 py-2 font-display text-sm transition-colors ${cost === k ? 'text-ink' : 'text-muted hover:text-ink'}`}>
            {k ? ui.costN(k) : ui.allFilter}
            {cost === k && <span className="absolute inset-x-2 bottom-0 h-0.5 bg-[var(--accent)]" />}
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
    </>
  );
  return { keep, bar };
}

/** One echo tile: art, cost, set icons, and who wears it. */
function EchoTile({ echo, sets, owner, title, selected, onClick, dragKey }: { echo: Echo; sets: number[]; owner?: number; title: string; selected?: boolean; onClick: () => void; dragKey?: string }) {
  return (
    <button onClick={onClick} title={title} aria-label={title} aria-pressed={selected}
      draggable={!!dragKey} onDragStart={dragKey ? (ev) => startDrag(ev, dragKey, echo.id) : undefined}
      className={`relative block w-full overflow-hidden rounded-lg border bg-gradient-to-b from-white/5 to-black/40 transition hover:border-[var(--accent)] ${selected ? 'border-[var(--accent)]' : 'border-white/10'}`}>
      {echoImg(echo.id) ? <img src={echoImg(echo.id)} alt="" loading="lazy" draggable={false} className="pointer-events-none aspect-square w-full object-cover" /> : <div className="aspect-square" />}
      <span className="absolute bottom-1 right-1 rounded border border-gold/40 bg-night-900/90 px-1 text-[0.625rem] font-semibold text-gold">{echo.cost}</span>
      <span className="absolute bottom-1 left-1 flex gap-0.5">
        {sets.slice(0, 3).map((id) => img(`sonata:${id}`) && <img key={id} src={img(`sonata:${id}`)} alt="" className="h-4 w-4 rounded-full bg-night-900/90" />)}
      </span>
      {owner !== undefined && img(`char:${owner}`) && <img src={img(`char:${owner}`)} alt="" className="absolute left-1 top-1 h-6 w-6 rounded-full border border-white/30 bg-night-900" />}
    </button>
  );
}

/** Your echoes: the spare ones (bank) and the ones other builds wear. "+" adds one from the game's catalogue. */
function EchoList({ items, picked, onPick, onAdd, nameOf }: {
  items: Item[]; picked: string | null; onPick: (key: string) => void; onAdd: (e: Echo) => void; nameOf: (id: number) => string;
}) {
  const { keep, bar } = useEchoFilter();
  const [adding, setAdding] = useState(false);
  const list = items.filter((x) => { const e = echoById(x.piece.echoId); return e && keep(e, x.piece.setId); });

  return (
    <div className="flex min-w-0 flex-col xl:col-start-2 xl:row-start-1 xl:min-h-0">
      {bar}
      <ul className="grid max-h-[35rem] content-start grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] xl:max-h-none xl:min-h-0 xl:flex-1 gap-2 overflow-y-auto pr-1 scroll-thin">
        <li>
          <button onClick={() => setAdding(true)} aria-label={ui.addEcho} title={ui.addEcho}
            className="flex aspect-square w-full items-center justify-center rounded-lg border-2 border-dashed border-white/20 text-3xl text-muted transition hover:border-gold hover:text-gold"><PlusMinus /></button>
        </li>
        {list.map((x) => {
          const e = echoById(x.piece.echoId)!;
          const title = `${e.name} · ${STAT_LABEL[x.piece.main.stat]}${x.owner !== undefined ? ` · ${ui.equippedBy(nameOf(x.owner))}` : ''}`;
          return (
            <motion.li key={x.key} layout>
              <EchoTile echo={e} sets={[x.piece.setId]} owner={x.owner} title={title} selected={x.key === picked} onClick={() => onPick(x.key)} dragKey={x.key} />
            </motion.li>
          );
        })}
      </ul>
      {!items.length && <p className="mt-2 text-sm text-muted">{ui.bankEmpty}</p>}
      <Modal open={adding} onClose={() => setAdding(false)} title={ui.addEcho} wide>
        <Catalogue onPick={(e) => { onAdd(e); setAdding(false); }} />
      </Modal>
    </div>
  );
}

/** Every echo in the game: picking one adds a new copy to the bank, to fill in by hand. */
function Catalogue({ onPick }: { onPick: (e: Echo) => void }) {
  const { keep, bar } = useEchoFilter();
  const list = data.echoes.filter((e) => e.sets.length && keep(e));
  return (
    <div>
      <p className="mb-3 text-sm text-muted">{ui.addEchoHint}</p>
      {bar}
      <ul className="grid max-h-[60vh] grid-cols-4 gap-2 overflow-y-auto pr-1 scroll-thin sm:grid-cols-6 lg:grid-cols-8">
        {list.map((e) => <li key={e.id}><EchoTile echo={e} sets={e.sets} title={e.name} onClick={() => onPick(e)} /></li>)}
      </ul>
    </div>
  );
}

type Action = { label: string; onClick?: () => void; title?: string; danger?: boolean };

/** The selected echo (a slot's, or one picked in the list): name, sets, main stat, substats, skill, set effect, actions. */
function EchoPanel({ heading, main, where, piece, pieces, weights, score, onChange, actions }: {
  heading: string; main: boolean; where: string; piece?: EchoPiece; pieces: EchoPiece[]; weights: Weights; score: EchoScore | null;
  onChange: (p: EchoPiece) => void; actions: Action[];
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
          <div className="text-xs uppercase tracking-wider text-muted">{heading}</div>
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
                {img(`sonata:${id}`) ? <img src={img(`sonata:${id}`)} alt="" className="h-6 w-6" /> : <span className="text-[0.625rem]">{s?.name[0]}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* stats and texts scroll; the name and the buttons stay */}
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1 scroll-thin [scrollbar-gutter:stable]">
      <div className="space-y-1.5">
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

      <div className="mt-4 space-y-2">
        {echo.skill.description && (
          <Section title={ui.echoSkill} note={!main ? ui.echoSkillMainOnly : undefined}>
            <RichText text={echo.skill.description} className={`text-sm ${main ? 'text-ink' : 'text-muted'}`} />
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

      </div>

      <div className="mt-3 text-xs text-muted">{where}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {actions.map((a) => (
          <button key={a.label} onClick={a.onClick} disabled={!a.onClick} title={a.title}
            className={`rounded-lg border border-white/15 py-2 text-sm disabled:opacity-30 ${a.danger ? 'hover:border-fusion hover:text-fusion' : 'hover:border-gold'}`}>{a.label}</button>
        ))}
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

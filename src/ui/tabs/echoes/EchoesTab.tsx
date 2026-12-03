import { useEffect, useMemo, useState } from 'react';
import data from '../../../data/current';
import { echoScores, statWeights } from '../../../engine';
import type { EchoPiece } from '../../../engine/types';
import { useBuild, useBuilds } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { echoImg, img } from '../../lib/theme';
import { CostBadge, EchoScoreBadge, PlusMinus, SonataIcon } from '../../components';
import { costOf, DRAG_TYPE, echoById, MAX_COST, pieceFor, SLOTS, type Item } from './echoUi';
import { EchoList } from './EchoList';
import { EchoPanel } from './EchoPanel';
import { RollValues } from './RollValues';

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
  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);
  const pieces = build.echoes.filter((p): p is EchoPiece => Boolean(p));
  const costLeft = MAX_COST - total + costOf(slots[slot]);

  const items = useMemo<Item[]>(() => [
    ...bank.map((e) => ({ key: `b:${e.id}`, piece: e, from: { bank: e.id } })),
    ...Object.values(builds).filter((b) => b.characterId !== characterId).flatMap((b) => b.echoes.flatMap((p, i) => (p
      ? [{ key: `c:${b.characterId}:${i}`, piece: p, from: { char: b.characterId, slot: i }, owner: b.characterId }] : []))),
  ], [bank, builds, characterId]);
  const picked = items.find((x) => x.key === pickedKey);
  // one pass: the slots, then every echo in the list, scored with this Resonator's weights
  const allScores = useMemo(() => echoScores(build, data, [...Array.from({ length: SLOTS }, (_, i) => build.echoes[i]), ...items.map((x) => x.piece)]), [build, items]);
  const scores = allScores.slice(0, SLOTS);
  const scoreOf = (key: string) => allScores[SLOTS + items.findIndex((x) => x.key === key)] ?? null;

  // echoes from screenshots: the file picker or a pasted image
  const [status, setStatus] = useState<string | null>(null);
  const addShots = async (files: File[]) => {
    if (!files.length) return;
    setStatus(ui.echoShotReading(files.length));
    const { readEchoFile } = await import('../../../import/browser');
    const read = await Promise.all(files.map((f) => readEchoFile(f).catch(() => ({ piece: null, level: null, warnings: ['not-an-echo'] }))));
    const pieces = read.flatMap((r) => (r.piece ? [r.piece] : []));
    if (pieces.length) { addToBank(pieces); setPicked(`b:${useBuilds.getState().bank.at(-1)!.id}`); }
    const notes = read.flatMap((r) => r.warnings.map((w) => (w === 'not-an-echo' ? ui.echoShotNone : w)));
    setStatus([pieces.length ? ui.echoShotAdded(pieces.length) : '', ...notes].filter(Boolean).join(' '));
  };
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));
      if (files.length) { e.preventDefault(); void addShots(files); }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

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
      <EchoPanel key={picked.key} heading={picked.owner ? ui.echoOf(nameOf(picked.owner)) : ui.spareEcho} main={false} piece={picked.piece} pieces={pieces} weights={weights} score={scoreOf(picked.key)}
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
                  {e && <CostBadge className="absolute -bottom-1 -right-1">{e.cost}</CostBadge>}
                  {p && <SonataIcon id={p.setId} className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-night-900" />}
                  {i === 0 && <span className="absolute -left-1 -top-1 rounded bg-gold/90 px-1 text-[0.5625rem] font-semibold uppercase text-night-900">{ui.mainTag}</span>}
                </button>
                {scores[i] ? <EchoScoreBadge s={scores[i]!} solid /> : <span className="h-4" />}
                </div>
              );
            })}
          </div>
        </div>

        <EchoList items={items} picked={pickedKey} onPick={setPicked} nameOf={nameOf} scoreOf={scoreOf} onShots={addShots} status={status}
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

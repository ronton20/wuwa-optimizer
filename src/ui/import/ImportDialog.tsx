import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import data from '../../data/current';
import type { SkillKind, StatKey } from '../../data/types';
import { cardToBuild, type CardResult } from '../../import/readCard';
import { defaultBuild, useBuilds } from '../../state/buildStore';
import { SKILL_LABEL, STAT_LABEL, ui } from '../../strings/en';
import { ELEMENT_COLOR, echoImg, img } from '../lib/theme';
import { rollColor, rollTitle } from '../lib/rollQuality';
import { Button, CharacterAvatar, CostBadge, IconSelect, Modal, Select, SonataIcon, Toggle } from '../components';

const FLAT = new Set<StatKey>(['atk', 'hp', 'def']);
const fmt = (s: StatKey, v: number) => (FLAT.has(s) ? `${v}` : `${v}%`);
const SKILL_ORDER: SkillKind[] = ['Normal', 'Skill', 'Forte', 'Liberation', 'Intro'];

/** Preview of what was read from a card; lets the user fix anything uncertain before it becomes their build. */
export function ImportDialog({ result, imageUrl, onClose }: { result: CardResult; imageUrl: string; onClose: () => void }) {
  const { builds, update, saveAs, select } = useBuilds();
  const [r, setR] = useState(result);
  const [rank, setRank] = useState(1);
  const [keepCopy, setKeepCopy] = useState(true);
  const [showCard, setShowCard] = useState(false);
  const c = data.characters.find((x) => x.id === r.characterId);
  const existing = c ? builds[c.id] : undefined;
  const weapon = data.weapons.find((w) => w.id === r.weaponId);

  // rank: the card doesn't show it, so start from the rank this weapon already has in the user's build
  useEffect(() => {
    setRank(existing && existing.weapon.id === r.weaponId ? existing.weapon.rank : 1);
  }, [existing, r.weaponId]);

  const charOptions = useMemo(() => [...data.characters].sort((a, b) => a.name.localeCompare(b.name))
    .map((x) => ({ value: String(x.id), label: x.name, icon: img(`char:${x.id}`) })), []);
  const weaponOptions = useMemo(() => data.weapons.filter((w) => !c || w.type === c.weaponType)
    .sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name))
    .map((w) => ({ value: String(w.id), label: w.name, icon: img(`weapon:${w.id}`) })), [c]);

  const apply = () => {
    if (!c) return;
    if (existing && keepCopy) saveAs(`${ui.beforeImport} ${new Date().toLocaleDateString()}`, existing);
    update(c.id, (b) => {
      const next = cardToBuild(r, b ?? defaultBuild(c.id));
      return { ...next, weapon: { ...next.weapon, rank } };
    });
    select(c.id);
    onClose();
  };
  const setEcho = (i: number, echoId: number) => setR((cur) => ({
    ...cur,
    echoes: cur.echoes.map((e, k) => {
      if (k !== i || !e.piece) return e;
      const echo = data.echoes.find((x) => x.id === echoId)!;
      return { ...e, confidence: 1, piece: { ...e.piece, echoId, setId: echo.sets.includes(e.piece.setId) ? e.piece.setId : echo.sets[0] } };
    }),
  }));

  return (
    <Modal open onClose={onClose} title={ui.importPreview} wide style={c ? ({ '--accent': ELEMENT_COLOR[c.element] } as CSSProperties) : undefined}
      actions={<Button size="sm" onClick={() => setShowCard((v) => !v)}>{showCard ? ui.hideCard : ui.showCard}</Button>}>
      <p className="-mt-3 mb-4 text-xs text-muted">{ui.importPreviewHint}</p>
      {showCard && <img src={imageUrl} alt="" className="mb-4 w-full rounded-lg" />}

      {r.warnings.length > 0 && (
        <ul className="mb-4 space-y-1 rounded-lg border border-[#f0c75e]/40 bg-[#f0c75e]/10 px-4 py-3 text-xs">
          {r.warnings.map((w, i) => <li key={i}>⚠ {w}</li>)}
        </ul>
      )}

      {/* character, sequence, weapon */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex items-center gap-3 rounded-xl bg-black/25 p-3">
          {c && <CharacterAvatar id={c.id} className="h-14 w-14 border-2 border-[var(--accent)]" />}
          <div className="min-w-0 flex-1 space-y-1.5">
            <IconSelect ariaLabel={ui.resonator} iconShape="round" value={c ? String(c.id) : ''} placeholder={ui.pickResonator} options={charOptions}
              onChange={(v) => setR({ ...r, characterId: Number(v) })} />
            <div className="flex items-center gap-2 text-xs text-muted">
              {ui.sequence}
              <Select size="xs" value={r.sequence} onChange={(e) => setR({ ...r, sequence: Number(e.target.value) })} aria-label={ui.sequence}>
                {[0, 1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>S{n}</option>)}
              </Select>
            </div>
          </div>
        </div>
        <div className="space-y-1.5 rounded-xl bg-black/25 p-3">
          <div className="flex gap-2">
            <IconSelect ariaLabel={ui.weapon} iconShape="wide" className="flex-1" value={weapon ? String(weapon.id) : ''} placeholder={ui.pickWeapon} options={weaponOptions}
              onChange={(v) => setR({ ...r, weaponId: Number(v) })} />
            <Select value={rank} onChange={(e) => setRank(Number(e.target.value))} aria-label={ui.rank} className="!border-[#f0c75e]/60">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>R{n}</option>)}
            </Select>
          </div>
          <p className="text-[0.6875rem] text-[#f0c75e]">{ui.rankNotOnCard}</p>
        </div>
      </div>

      {/* skill levels */}
      <div className="mt-3 flex flex-wrap gap-2">
        {SKILL_ORDER.map((k) => (
          <label key={k} className="flex items-center gap-2 rounded-full bg-black/25 py-1 pl-3 pr-1 text-xs">
            <span className="text-muted">{SKILL_LABEL[k]}</span>
            <Select size="xs" round value={r.skillLevels[k] ?? 10} onChange={(e) => setR({ ...r, skillLevels: { ...r.skillLevels, [k]: Number(e.target.value) } })}>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>Lv {n}</option>)}
            </Select>
          </label>
        ))}
      </div>

      {/* echoes */}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {r.echoes.map((e, i) => {
          if (!e.piece) return <li key={i} className="rounded-xl border border-dashed border-white/15 p-3 text-xs text-muted">{ui.echoUnread(i + 1)}</li>;
          const p = e.piece;
          const echo = data.echoes.find((x) => x.id === p.echoId)!;
          const unsure = e.confidence < 0.6;
          const options = [p.echoId, ...e.alternatives].map((id) => {
            const x = data.echoes.find((y) => y.id === id)!;
            return { value: String(id), label: x.name, icon: echoImg(id) };
          });
          return (
            <li key={i} className={`rounded-xl border p-3 ${unsure ? 'border-[#f0c75e]/60 bg-[#f0c75e]/5' : 'border-white/10 bg-black/25'}`}>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-[0.625rem] uppercase tracking-widest text-muted">{i === 0 ? ui.mainEcho : `${ui.echo} ${i + 1}`}</span>
                <CostBadge className="ml-auto">{echo.cost}</CostBadge>
              </div>
              <IconSelect ariaLabel={`${ui.echo} ${i + 1}`} className="w-full" value={String(p.echoId)} options={options} onChange={(v) => setEcho(i, Number(v))} searchable={false} />
              {unsure && <p className="mt-1 text-[0.6875rem] text-[#f0c75e]">{ui.echoUnsure}</p>}
              <div className="mt-2 flex items-center gap-1.5 text-[0.6875rem] text-muted">
                <SonataIcon id={p.setId} />
                <span className="truncate">{data.sonatas.find((s) => s.id === p.setId)?.name}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm text-gold-soft"><span>{STAT_LABEL[p.main.stat]}</span><span className="tabular">{fmt(p.main.stat, p.main.value)}</span></div>
              <ul className="mt-1 space-y-0.5 text-xs">
                {p.subs.map((s) => (
                  <li key={s.stat} className="flex justify-between gap-2">
                    <span className="truncate text-ink/80">{STAT_LABEL[s.stat]}</span>
                    <span className="tabular font-semibold" style={{ color: rollColor(s.stat, s.value) }} title={rollTitle(s.stat, s.value)}>{fmt(s.stat, s.value)}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        {existing && <Toggle on={keepCopy} onChange={setKeepCopy} label={ui.keepCurrentCopy} className="text-xs text-muted">{ui.keepCurrentCopy}</Toggle>}
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={onClose}>{ui.cancel}</Button>
          <Button variant="primary" size="lg" onClick={apply} disabled={!c}>{existing ? ui.importReplace : ui.importApply}</Button>
        </div>
      </div>
    </Modal>
  );
}

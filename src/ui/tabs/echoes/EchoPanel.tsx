import data from '../../../data/current';
import type { StatKey } from '../../../data/types';
import type { EchoScore } from '../../../engine';
import type { EchoPiece } from '../../../engine/types';
import { STAT_LABEL, ui } from '../../../strings/en';
import { img } from '../../lib/theme';
import { rollColor, rollTitle } from '../../lib/rollQuality';
import { Button, Collapsible, CostBadge, EchoScoreBadge, IconSelect, Label, RichText, Select, SonataIcon } from '../../components';
import { echoById, FLAT, fmt, type Weights } from './echoUi';

export type Action = { label: string; onClick?: () => void; title?: string; danger?: boolean };

/** The selected echo (a slot's, or one picked in the list): name, sets, main stat, substats, skill, set effect, actions. */
export function EchoPanel({ heading, main, where, piece, pieces, weights, score, onChange, actions }: {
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
          <Label>{heading}</Label>
          <div className="font-display text-xl leading-tight">{echo.name}</div>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted">
            <CostBadge className="!bg-transparent !text-xs">{ui.costN(echo.cost)}</CostBadge>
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
                {img(`sonata:${id}`) ? <SonataIcon id={id} className="h-6 w-6" /> : <span className="text-[0.625rem]">{s?.name[0]}</span>}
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
        <Label className="mb-1">{ui.substats}</Label>
        <ul className="space-y-1.5">
          {subs.map((s, i) => {
            const used = new Set(subs.filter((x, k) => x && k !== i).map((x) => x!.stat));
            return (
              <li key={i} className="flex gap-2">
                <IconSelect ariaLabel={`${ui.substats} ${i + 1}`} className="min-w-0 flex-1" value={s?.stat ?? ''} placeholder={ui.emptySub}
                  options={[{ value: '', label: ui.emptySub }, ...subKeys.map((k) => ({ value: k, label: `${STAT_LABEL[k]}${FLAT.has(k) ? ui.flatSuffix : ''}`, tone: weights[k], disabled: used.has(k), hint: used.has(k) ? ui.inUse : undefined }))]}
                  onChange={(v) => setSub(i, v ? { stat: v as StatKey, value: rolls[v as StatKey]![0] } : null)} />
                <Select disabled={!s} value={s?.value ?? ''} onChange={(e) => s && setSub(i, { ...s, value: Number(e.target.value) })} aria-label={`${ui.substats} ${i + 1} value`}
                  title={s ? rollTitle(s.stat, s.value) : undefined} style={s ? { color: rollColor(s.stat, s.value), borderColor: rollColor(s.stat, s.value) + '66' } : undefined}
                  className="tabular w-24 text-right font-semibold">
                  {s && rolls[s.stat]!.map((v) => <option key={v} value={v} style={{ color: rollColor(s.stat, v) }}>{fmt(s.stat, v)}</option>)}
                </Select>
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
          <Collapsible title={ui.echoSkill} note={!main ? ui.echoSkillMainOnly : undefined}>
            <RichText text={echo.skill.description} className={`text-sm ${main ? 'text-ink' : 'text-muted'}`} />
          </Collapsible>
        )}
        {set && (
          <Collapsible title={ui.sonataEffect} open>
            {set.effects.map((e) => {
              const on = setCount >= e.pieces;
              return (
                <div key={e.pieces} className="mt-2 text-sm first:mt-0">
                  <span className={`font-semibold ${on ? 'text-aero' : 'text-muted'}`}>{set.name} ({Math.min(setCount, e.pieces)}/{e.pieces})</span>
                  <RichText text={e.description} className={`block text-xs ${on ? 'text-ink' : 'text-muted'}`} />
                </div>
              );
            })}
          </Collapsible>
        )}
      </div>

      </div>

      <div className="mt-3 text-xs text-muted">{where}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {actions.map((a) => (
          <Button key={a.label} shape="box" variant={a.danger ? 'danger' : 'outline'} onClick={a.onClick} disabled={!a.onClick} title={a.title} className="!py-2">{a.label}</Button>
        ))}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../data/current';
import type { Character, Skill, SkillKind, StatNode } from '../../data/types';
import { useBuild, useBuilds } from '../../state/buildStore';
import { LevelSlider, PlusMinus, RichText, Segmented, Toggle } from '../components/kit';
import { collectEffects, modeChoice } from '../../engine';
import { img } from '../theme';
import { SKILL_LABEL, STAT_LABEL, ui } from '../../strings/en';
import { lineNotes, scaledMultiplier } from '../skillLineNotes';
import type { Build } from '../../engine/types';
import { LineDamage } from '../components/LineDamage';

/**
 * In-game Forte layout: five columns (Normal, Skill, Forte, Liberation, Intro).
 * Each non-Forte column has its skill at the bottom and two stat nodes above it (tree indices 9-12 below 13-16);
 * the Forte column has the two inherent skills above it (tree indices 4, 5).
 */
const COLUMNS: { kind: SkillKind; skill: number; above: [number, number] | 'inherents' }[] = [
  { kind: 'Normal', skill: 1, above: [9, 13] },
  { kind: 'Skill', skill: 2, above: [10, 14] },
  { kind: 'Forte', skill: 7, above: 'inherents' },
  { kind: 'Liberation', skill: 3, above: [11, 15] },
  { kind: 'Intro', skill: 6, above: [12, 16] },
];
/** the game's arc: the Forte column stands highest, Normal Attack and Intro lowest */
const RAISE: Record<SkillKind, string> = { Normal: '', Skill: 'mb-8 sm:mb-20', Forte: 'mb-12 sm:mb-28', Liberation: 'mb-8 sm:mb-20', Intro: '' } as Record<SkillKind, string>;
const RESONANCE_MODE = 'Resonance Mode';
const LEVELED: SkillKind[] = ['Normal', 'Skill', 'Forte', 'Liberation', 'Intro'];

type Sel = { type: 'skill'; skill: Skill } | { type: 'node'; node: StatNode };

const skillAt = (c: Character, index: number) => c.skills.find((s) => s.treeIndex === index);
const nodeAt = (c: Character, index: number) => c.statNodes.find((n) => n.index === index);
const nodeIconKey = (n: StatNode) => `node:${n.icon.split('/').pop()!.split('.')[0]}` as const;
const statText = (n: StatNode) => n.stats.map((s) => `${STAT_LABEL[s.stat]} +${s.value}${['atk', 'hp', 'def'].includes(s.stat) ? '' : '%'}`).join(', ');

export function SkillsTab({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const update = useBuilds((s) => s.update);
  const c = data.characters.find((x) => x.id === characterId)!;
  const [sel, setSel] = useState<Sel | null>(() => {
    const s = skillAt(c, 3);
    return s ? { type: 'skill', skill: s } : null;
  });
  const level = (k: SkillKind) => build.skillLevels[k] ?? 10;
  const setLevel = (kind: SkillKind, lv: number) => update(characterId, (b) => ({ ...b, skillLevels: { ...b.skillLevels, [kind]: Math.max(1, Math.min(10, lv)) } }));
  const isSel = (x: Skill | StatNode | undefined) => !!x && !!sel && (sel.type === 'skill' ? sel.skill === x : sel.node === x);
  const extras = [skillAt(c, 8), skillAt(c, 17)].filter((s): s is Skill => !!s);

  const off = new Set(build.nodesOff ?? []);
  const isOn = (index: number) => !off.has(index);
  const nodeOn = (n: StatNode) => isOn(n.index);
  /** In game the upper node needs the lower one: turning a lower node off turns its upper node off, and vice versa.
   *  Pairs: stat nodes 9→13 … 12→16, inherents 4→5. */
  const setOn = (index: number, on: boolean) => update(characterId, (b) => {
    const next = new Set(b.nodesOff ?? []);
    const [lower, upper] = index === 4 || index === 5 ? [4, 5] : index <= 12 ? [index, index + 4] : [index - 4, index];
    if (on) { next.delete(index); if (index === upper) next.delete(lower); }
    else { next.add(index); if (index === lower) next.add(upper); }
    return { ...b, nodesOff: [...next].sort((a, x) => a - x) };
  });
  const setNode = (n: StatNode, on: boolean) => setOn(n.index, on);
  const allNodes = c.statNodes.every(nodeOn) && isOn(4) && isOn(5);
  // the Resonator's own Resonance Mode pickers (Hsin, Lucilla, …), not a teammate's
  const modeRows = [...new Map(collectEffects(build, data)
    .filter((e) => e.mode && e.mode.label === RESONANCE_MODE && !/^t\d\./.test(e.id))
    .map((e) => [e.mode!.key, e.mode!])).values()];
  const setMode = (key: string, i: number) => update(characterId, (b) => ({ ...b, conditions: { ...b.conditions, [key]: i } }));

  const details = sel && (
    <AnimatePresence mode="wait">
      <motion.div key={sel.type === 'skill' ? `s${sel.skill.id}` : `n${sel.node.id}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
        className="flex min-h-0 flex-col rounded-xl border border-white/10 bg-black/35 p-4 lg:max-h-[calc(100vh-2rem)] xl:h-full xl:max-h-full">
        {sel.type === 'node' ? (
          <div className="flex items-center gap-3">
            {img(nodeIconKey(sel.node)) && <img src={img(nodeIconKey(sel.node))} alt="" className={`h-10 w-10 ${nodeOn(sel.node) ? '' : 'opacity-35 grayscale'}`} />}
            <div className="min-w-0 flex-1">
              <div className="text-xs uppercase tracking-wider text-muted">{ui.statNode}</div>
              <div className={`font-display text-lg ${nodeOn(sel.node) ? 'text-gold-soft' : 'text-muted line-through'}`}>{statText(sel.node)}</div>
              <div className="text-xs text-muted">{nodeOn(sel.node) ? ui.statNodeOn : ui.statNodeOff}</div>
            </div>
            <Toggle on={nodeOn(sel.node)} onChange={(v) => setNode(sel.node, v)} label={statText(sel.node)} />
          </div>
        ) : (
          <SkillDetail build={build} characterName={c.name} skill={sel.skill} level={LEVELED.includes(sel.skill.kind) ? level(sel.skill.kind) : null} onLevel={(v) => setLevel(sel.skill.kind, v)}
            toggle={sel.skill.kind === 'Inherent' && sel.skill.treeIndex ? { on: isOn(sel.skill.treeIndex), set: (v) => setOn(sel.skill.treeIndex!, v) } : undefined} />
        )}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <div className="space-y-4 xl:flex xl:h-full xl:flex-col xl:space-y-0 xl:gap-4">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">{ui.skillsHint}</p>
        <div className="flex gap-2">
          <button onClick={() => update(characterId, (b) => ({ ...b, nodesOff: allNodes ? [4, 5, ...c.statNodes.map((n) => n.index)] : [] }))}
            className="rounded-full border border-white/15 px-3 py-1 text-xs text-muted hover:border-gold hover:text-ink">{allNodes ? ui.nodesAllOff : ui.nodesAllOn}</button>
          <button onClick={() => update(characterId, (b) => ({ ...b, skillLevels: {} }))} className="rounded-full border border-white/15 px-3 py-1 text-xs text-muted hover:border-gold hover:text-ink">{ui.setAll10}</button>
        </div>
      </div>

      {/* in-game layout: the selected node's details on the left, the tree on the right */}
      <div className="grid gap-4 lg:grid-cols-[460px_minmax(0,1fr)] xl:min-h-0 xl:flex-1">
        <div className="order-2 flex min-h-0 flex-col lg:sticky lg:top-4 lg:order-1 lg:max-h-[calc(100vh-2rem)] lg:self-start xl:static xl:h-full xl:max-h-none">{details}</div>

        <div className="relative order-1 flex min-h-[460px] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-black/30 px-1 pb-24 pt-14 sm:min-h-[560px] sm:px-6 lg:order-2">
          {/* the game's rings behind the tree */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[88%] -translate-x-1/2 -translate-y-1/2">
            {[420, 760, 1100].map((d) => (
              <span key={d} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" style={{ width: d, height: d }} />
            ))}
          </div>

          {modeRows.length > 0 && (
            <div className="absolute left-3 top-3 z-20 flex flex-col items-start gap-1">
              {modeRows.map((m) => <Segmented key={m.key} options={m.options} value={modeChoice(m.key, build.conditions)} onChange={(i) => setMode(m.key, i)} label={m.label} />)}
            </div>
          )}

          <div className="relative mx-auto flex w-full max-w-[860px] items-end justify-around">
            {COLUMNS.map((col) => {
              const skill = skillAt(c, col.skill);
              const isForte = col.kind === 'Forte';
              const above = col.above === 'inherents' ? [skillAt(c, 5), skillAt(c, 4)] : [nodeAt(c, col.above[1]), nodeAt(c, col.above[0])];
              return (
                <div key={col.kind} className={`flex w-1/5 flex-col items-center ${RAISE[col.kind]}`}>
                  <div className="relative flex flex-col items-center gap-7 sm:gap-14">
                    <span aria-hidden className="absolute left-1/2 top-2 bottom-8 w-px -translate-x-1/2 bg-gradient-to-b from-white/10 via-white/40 to-[var(--accent)]/70" />
                    <span aria-hidden className="z-10 -mb-3 text-xs leading-none text-white/40 sm:-mb-6">⌃</span>
                    {above.map((x, i) => x && (
                      <div key={i} className="z-10">
                        {'stats' in x
                          ? <NodeButton label={statText(x)} icon={img(nodeIconKey(x))} on={nodeOn(x)} selected={isSel(x)}
                              onClick={() => (isSel(x) ? setNode(x, !nodeOn(x)) : setSel({ type: 'node', node: x }))} />
                          : <NodeButton label={x.name} icon={img(`skill:${x.id}`)} on={isOn(x.treeIndex!)} selected={isSel(x)} inherent
                              onClick={() => (isSel(x) ? setOn(x.treeIndex!, !isOn(x.treeIndex!)) : setSel({ type: 'skill', skill: x }))} />}
                      </div>
                    ))}
                    {skill && <Diamond skill={skill} big={isForte} selected={isSel(skill)} onClick={() => setSel({ type: 'skill', skill })} label={SKILL_LABEL[col.kind]} />}
                  </div>
                  <div className="mt-3 font-display text-xs tabular sm:text-sm">Lv.<span className="text-gold">{level(col.kind)}</span><span className="text-muted">/10</span></div>
                  <span className="text-center text-[10px] leading-tight text-muted sm:text-xs">{SKILL_LABEL[col.kind]}</span>
                </div>
              );
            })}
          </div>

          {/* Outro and Tune skills sit low, either side of the Forte */}
          {extras.length > 0 && (
            <div className="absolute inset-x-0 bottom-4 mx-auto flex max-w-[860px] justify-center gap-[22%]">
              {extras.map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-1">
                  <NodeButton label={s.name} icon={img(`skill:${s.id}`)} on selected={isSel(s)} inherent onClick={() => setSel({ type: 'skill', skill: s })} />
                  <span className="max-w-24 truncate text-center text-[10px] text-muted" title={s.name}>{SKILL_LABEL[s.kind]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** a skill's diamond at the foot of its column */
function Diamond({ skill, big, selected, onClick, label }: { skill: Skill; big: boolean; selected: boolean; onClick: () => void; label: string }) {
  return (
    <motion.button onClick={onClick} aria-pressed={selected} title={skill.name}
      whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className="group z-10 flex items-center justify-center">
      <span className={`relative flex rotate-45 items-center justify-center border-2 transition-[background-color,border-color,box-shadow] duration-300 ${big ? 'h-12 w-12 sm:h-[4.5rem] sm:w-[4.5rem]' : 'h-10 w-10 sm:h-14 sm:w-14'} ${selected
        ? 'border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_22px_var(--accent)]'
        : 'border-white bg-white shadow-[0_0_0_transparent] group-hover:shadow-[0_0_16px_rgba(255,255,255,0.55)]'}`}>
        {img(`skill:${skill.id}`)
          ? <img src={img(`skill:${skill.id}`)} alt="" className={`-rotate-45 object-contain transition duration-300 ${big ? 'h-9 w-9 sm:h-12 sm:w-12' : 'h-7 w-7 sm:h-10 sm:w-10'} ${selected ? '' : 'brightness-0 opacity-75'}`} />
          : <span className={`-rotate-45 font-display text-lg ${selected ? 'text-white' : 'text-night-900'}`}>{label[0]}</span>}
      </span>
    </motion.button>
  );
}

function NodeButton({ label, icon, on, selected, onClick, inherent }: { label: string; icon: string; on: boolean; selected: boolean; onClick: () => void; inherent?: boolean }) {
  const look = selected
    ? (on ? 'border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_16px_var(--accent)]' : 'border-[var(--accent)] bg-[#2a3142]')
    : (on ? 'border-white bg-white shadow-[0_0_10px_rgba(255,255,255,0.35)] hover:shadow-[0_0_16px_rgba(255,255,255,0.6)]' : 'border-white/15 bg-[#2a3142] hover:border-white/40');
  return (
    <motion.button onClick={onClick} title={`${label} (${on ? 'on' : 'off'})`} aria-label={label} aria-pressed={on}
      whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      className={`relative flex items-center justify-center rounded-full border-2 transition-[background-color,border-color,box-shadow] duration-300 ${inherent ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-9 w-9 sm:h-10 sm:w-10'} ${look}`}>
      {/* burst when switched on */}
      <AnimatePresence>
        {on && (
          <motion.span key="burst" aria-hidden initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 1.9, opacity: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }} className="pointer-events-none absolute inset-0 rounded-full border-2 border-white" />
        )}
      </AnimatePresence>
      <motion.span key={String(on)} initial={{ scale: 0.55, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        className="flex h-3/4 w-3/4 items-center justify-center">
        {icon
          ? <img src={icon} alt="" className={`h-full w-full object-contain transition duration-300 ${on ? (selected ? '' : 'brightness-0 opacity-80') : 'opacity-35'}`} />
          : <span className={`text-xs ${on ? (selected ? 'text-white' : 'text-night-900') : 'text-muted'}`}>◆</span>}
      </motion.span>
    </motion.button>
  );
}

function SkillDetail({ build, characterName, skill, level, onLevel, toggle }: { build: Build; characterName: string; skill: Skill; level: number | null; onLevel: (v: number) => void; toggle?: { on: boolean; set: (v: boolean) => void } }) {
  const lv = level ?? 10;
  const [view, setView] = useState<'details' | 'description'>(skill.rows.length ? 'details' : 'description');
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex min-h-0 flex-col gap-4 lg:h-full">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        {img(`skill:${skill.id}`) && <img src={img(`skill:${skill.id}`)} alt="" className="h-11 w-11 rounded-lg bg-black/40 p-1" />}
        <div className="min-w-0 flex-1">
          <div className="text-xs uppercase tracking-wider text-muted">{SKILL_LABEL[skill.kind]}</div>
          <div className={`font-display text-lg ${toggle && !toggle.on ? 'text-muted line-through' : ''}`}>{skill.name}</div>
          {toggle && <div className="text-xs text-muted">{toggle.on ? ui.inherentOn : ui.inherentOff}</div>}
        </div>
        {toggle && <Toggle on={toggle.on} onChange={toggle.set} label={skill.name} />}
        {skill.rows.length > 0 && (
          <div role="tablist" aria-label={skill.name} className="flex rounded-full border border-white/15 p-0.5 text-xs">
            {(['description', 'details'] as const).map((v) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
                className={`relative rounded-full px-3 py-1 transition-colors ${view === v ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                {view === v && <motion.span layoutId="skill-view" transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--accent)_35%,transparent)]" />}
                <span className="relative">{v === 'details' ? ui.skillDetails : ui.skillDescription}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {level != null && (
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => onLevel(lv - 1)} disabled={lv <= 1} aria-label={ui.levelDown} className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 hover:border-gold disabled:opacity-30"><PlusMinus minus /></button>
          <div className="flex-1"><LevelSlider value={lv} onChange={onLevel} label={`${skill.name} level`} /></div>
          <button onClick={() => onLevel(lv + 1)} disabled={lv >= 10} aria-label={ui.levelUp} className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 hover:border-gold disabled:opacity-30"><PlusMinus /></button>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1 scroll-thin [scrollbar-gutter:stable]">
      {view === 'details' ? (
        <table className="w-full table-fixed text-sm">
          <colgroup><col /><col className="w-36" /></colgroup>
          <tbody>
            {skill.rows.map((r, i) => {
              const value = r.values[lv - 1] ?? r.values.at(-1) ?? '';
              // its sequence / inherent upgrades and the changes to its numbers, with their source (skills.ts)
              const { notes, factor } = r.hits ? lineNotes(build, characterName, skill.kind, r.label) : { notes: [], factor: 1 };
              const shown = open === r.label;
              return [
                <tr key={i} className="border-t border-white/5 align-top">
                  <td className={`py-1.5 pr-3 ${r.hits ? 'text-ink' : 'text-muted'}`}>
                    {r.label}
                    {r.fromText && <span className="ml-2 text-xs text-muted" title={ui.fromTextHint}>{ui.fromText(r.seq)}</span>}
                    {notes.length > 0 && (
                      <ul className="mt-0.5 space-y-0.5 text-xs">
                        {notes.map((n, k) => (
                          <li key={k} className={n.active ? 'text-ink/70' : 'text-muted/60 line-through'} title={n.active ? undefined : ui.lineNotReached}>{n.text}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="tabular py-1.5 text-right text-gold-soft">
                    {/* a damage line's value opens its damage and where it comes from */}
                    {r.hits ? (
                      <button onClick={() => setOpen(shown ? null : r.label)} aria-expanded={shown} title={ui.lineBreakdownHint}
                        className={`rounded px-1 text-right transition hover:bg-white/10 ${shown ? 'bg-white/10' : ''}`}>
                        {factor !== 1 ? <><div>{scaledMultiplier(value, factor)}</div><div className="text-xs text-muted">{ui.lineWithUpgrades(value)}</div></> : value}
                      </button>
                    ) : value}
                  </td>
                </tr>,
                r.hits && (
                  <tr key={`${i}-dmg`}>
                    <td colSpan={2} className="p-0">
                      <AnimatePresence initial={false}>{shown && <LineDamage key="dmg" build={build} kind={skill.kind} row={r.label} />}</AnimatePresence>
                    </td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </table>
      ) : (
        <RichText text={skill.description} className="text-sm leading-relaxed text-ink/85" />
      )}
      </div>
    </div>
  );
}

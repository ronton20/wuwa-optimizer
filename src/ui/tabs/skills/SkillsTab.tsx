import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../../data/current';
import type { Skill, SkillKind, StatNode } from '../../../data/types';
import { collectEffects, modeChoice } from '../../../engine';
import { useBuild, useBuilds } from '../../../state/buildStore';
import { SKILL_LABEL, STAT_LABEL, ui } from '../../../strings/en';
import { img } from '../../lib/theme';
import { COLUMNS, nodeAt, nodeIconKey, skillAt } from '../../lib/skillTree';
import { Button, Label, Segmented, Toggle } from '../../components';
import { NodeButton } from './NodeButton';
import { SkillDetail } from './SkillDetail';
import { SkillDiamond } from './SkillDiamond';

/** the game's arc: the Forte column stands highest, Normal Attack and Intro lowest */
const RAISE: Record<SkillKind, string> = { Normal: '', Skill: 'mb-8 sm:mb-20', Forte: 'mb-12 sm:mb-28', Liberation: 'mb-8 sm:mb-20', Intro: '' } as Record<SkillKind, string>;
const RESONANCE_MODE = 'Resonance Mode';
const LEVELED: SkillKind[] = ['Normal', 'Skill', 'Forte', 'Liberation', 'Intro'];

type Sel = { type: 'skill'; skill: Skill } | { type: 'node'; node: StatNode };

const statText = (n: StatNode) => n.stats.map((s) => `${STAT_LABEL[s.stat]} +${s.value}${['atk', 'hp', 'def'].includes(s.stat) ? '' : '%'}`).join(', ');

/** The skill tree like the game's: the selected node's details on the left, the tree on the right. */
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
              <Label>{ui.statNode}</Label>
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
          <Button size="sm" onClick={() => update(characterId, (b) => ({ ...b, nodesOff: allNodes ? [4, 5, ...c.statNodes.map((n) => n.index)] : [] }))} className="text-muted hover:text-ink">{allNodes ? ui.nodesAllOff : ui.nodesAllOn}</Button>
          <Button size="sm" onClick={() => update(characterId, (b) => ({ ...b, skillLevels: {} }))} className="text-muted hover:text-ink">{ui.setAll10}</Button>
        </div>
      </div>

      {/* in-game layout: the selected node's details on the left, the tree on the right */}
      <div className="grid gap-4 lg:grid-cols-[28.75rem_minmax(0,1fr)] xl:min-h-0 xl:flex-1">
        <div className="order-2 flex min-h-0 flex-col lg:sticky lg:top-4 lg:order-1 lg:max-h-[calc(100vh-2rem)] lg:self-start xl:static xl:h-full xl:max-h-none">{details}</div>

        <div className="relative order-1 flex min-h-[28.75rem] flex-col justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/30 px-1 pb-24 pt-14 [container-type:size] sm:min-h-[35rem] sm:pb-6 sm:px-6 lg:order-2">

          {modeRows.length > 0 && (
            <div className="absolute left-3 top-3 z-20 flex flex-col items-start gap-1">
              {modeRows.map((m) => <Segmented key={m.key} options={m.options} value={modeChoice(m.key, build.conditions)} onChange={(i) => setMode(m.key, i)} label={m.label} />)}
            </div>
          )}

          <div className="relative mx-auto flex w-full max-w-[53.75rem] items-end justify-around">
            {/* the game's rings behind the tree, centred under its bottom */}
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2">
              {[420, 760, 1100].map((d) => (
                <span key={d} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" style={{ width: `${d / 16}rem`, height: `${d / 16}rem` }} />
              ))}
            </div>
            {COLUMNS.map((col) => {
              const skill = skillAt(c, col.skill);
              const isForte = col.kind === 'Forte';
              const above = col.above === 'inherents' ? [skillAt(c, 5), skillAt(c, 4)] : [nodeAt(c, col.above[1]), nodeAt(c, col.above[0])];
              return (
                <div key={col.kind} className={`flex w-1/5 flex-col items-center ${RAISE[col.kind]}`}>
                  <div className="relative flex flex-col items-center gap-7 sm:gap-[max(3.5rem,11cqh)]">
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
                    {skill && <SkillDiamond skill={skill} big={isForte} selected={isSel(skill)} onClick={() => setSel({ type: 'skill', skill })} label={SKILL_LABEL[col.kind]} />}
                  </div>
                  <div className="mt-3 font-display text-xs tabular sm:text-sm">Lv.<span className="text-gold">{level(col.kind)}</span><span className="text-muted">/10</span></div>
                  <span className="text-center text-[0.625rem] leading-tight text-muted sm:text-xs">{SKILL_LABEL[col.kind]}</span>
                </div>
              );
            })}
          </div>

          {/* Outro and Tune skills sit low, either side of the Forte */}
          {extras.length > 0 && (
            <div className="absolute inset-x-0 bottom-4 mx-auto flex max-w-[53.75rem] justify-center gap-[22%] sm:relative sm:inset-auto sm:bottom-auto sm:mt-[max(1.5rem,5cqh)] sm:w-full">
              {extras.map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-1">
                  <NodeButton label={s.name} icon={img(`skill:${s.id}`)} on selected={isSel(s)} inherent onClick={() => setSel({ type: 'skill', skill: s })} />
                  <span className="max-w-24 truncate text-center text-[0.625rem] text-muted" title={s.name}>{SKILL_LABEL[s.kind]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

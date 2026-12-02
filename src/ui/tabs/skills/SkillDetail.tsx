import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import type { Skill } from '../../../data/types';
import type { Build } from '../../../engine/types';
import { SKILL_LABEL, ui } from '../../../strings/en';
import { img } from '../../lib/theme';
import { lineNotes, scaledMultiplier } from '../../lib/skillLineNotes';
import { Label, LevelSlider, RichText, Segmented, Stepper, Toggle } from '../../components';
import { LineDamage } from './LineDamage';

/** A skill's level, its damage lines (each opens its damage breakdown) or its description. */
export function SkillDetail({ build, characterName, skill, level, onLevel, toggle }: { build: Build; characterName: string; skill: Skill; level: number | null; onLevel: (v: number) => void; toggle?: { on: boolean; set: (v: boolean) => void } }) {
  const lv = level ?? 10;
  const [view, setView] = useState<'details' | 'description'>(skill.rows.length ? 'details' : 'description');
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex min-h-0 flex-col gap-4 lg:h-full">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        {img(`skill:${skill.id}`) && <img src={img(`skill:${skill.id}`)} alt="" className="h-11 w-11 rounded-lg bg-black/40 p-1" />}
        <div className="min-w-0 flex-1">
          <Label>{SKILL_LABEL[skill.kind]}</Label>
          <div className={`font-display text-lg ${toggle && !toggle.on ? 'text-muted line-through' : ''}`}>{skill.name}</div>
          {toggle && <div className="text-xs text-muted">{toggle.on ? ui.inherentOn : ui.inherentOff}</div>}
        </div>
        {toggle && <Toggle on={toggle.on} onChange={toggle.set} label={skill.name} />}
        {skill.rows.length > 0 && (
          <Segmented options={[ui.skillDescription, ui.skillDetails]} value={view === 'details' ? 1 : 0} onChange={(i) => setView(i ? 'details' : 'description')} label={skill.name} />
        )}
      </div>
      {level != null && (
        <Stepper value={lv} min={1} max={10} onChange={onLevel} label={`${skill.name} level`} fewer={ui.levelDown} more={ui.levelUp}>
          <LevelSlider value={lv} onChange={onLevel} label={`${skill.name} level`} />
        </Stepper>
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

import { useState } from 'react';
import data from '../../data/current';
import type { GameEvent } from '../../engine/rotation/machine';
import type { Build, ModKey } from '../../engine/types';
import { EVENT_LABEL, useBuilds, type CustomBuff, type Team } from '../../state/buildStore';
import { ui } from '../../strings/en';
import { SectionTitle } from '../components/kit';
import { modLabel } from '../effectText';
import { ELEMENT_COLOR, img } from '../theme';
import { BuffsTab } from '../tabs/BuffsTab';

const uid = () => Math.random().toString(36).slice(2, 10);
const char = (id: number) => data.characters.find((c) => c.id === id)!;

const CUSTOM_KEYS: ModKey[] = [
  'atkPct', 'hpPct', 'defPct', 'atk', 'critRate', 'critDmg', 'dmgAll', 'dmgGlacio', 'dmgFusion', 'dmgElectro', 'dmgAero', 'dmgSpectro', 'dmgHavoc',
  'dmgBasic', 'dmgHeavy', 'dmgSkill', 'dmgLib', 'dmgIntro', 'dmgEcho', 'amplify', 'resShred', 'defIgnore',
];
// Forte has no wording the rotation's timing reads back, so it isn't offered
const TRIGGERS: GameEvent[] = ['basic', 'heavy', 'skill', 'liberation', 'echo', 'intro', 'outro'];

/** A team's fight setup beside its rotation: each member's toggles for this team, and custom buffs. */
export function TeamSetup({ team, builds }: { team: Team; builds: Record<number, Build> }) {
  const updateTeam = useBuilds((s) => s.updateTeam);
  const [who, setWho] = useState(team.members[0]);
  const member = team.members.includes(who) ? who : team.members[0];
  const setCondition = (key: string, v: boolean | number) =>
    updateTeam(team.id, (t) => ({ ...t, conditions: { ...t.conditions, [member]: { ...t.conditions?.[member], [key]: v } } }));

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>{ui.teamBuffs}</SectionTitle>
        <div role="tablist" aria-label={ui.teamBuffs} className="mb-4 flex gap-2">
          {team.members.map((m) => {
            const on = m === member;
            const src = img(`char:${m}`);
            return (
              <button key={m} role="tab" aria-selected={on} onClick={() => setWho(m)}
                className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs transition ${on ? 'border-[var(--accent)] text-ink' : 'border-white/10 text-muted hover:text-ink'}`}>
                {src ? <img src={src} alt="" className="h-6 w-6 rounded-full object-cover" /> : <span className="h-6 w-6 rounded-full" style={{ background: ELEMENT_COLOR[char(m).element] }} />}
                {char(m).name}
              </button>
            );
          })}
        </div>
        {builds[member] && <BuffsTab build={builds[member]} onSet={setCondition} rotation />}
      </div>
      <CustomBuffs team={team} />
    </div>
  );
}

function CustomBuffs({ team }: { team: Team }) {
  const updateTeam = useBuilds((s) => s.updateTeam);
  const list = team.custom ?? [];
  const save = (next: CustomBuff[]) => updateTeam(team.id, (t) => ({ ...t, custom: next }));
  const patch = (id: string, p: Partial<CustomBuff>) => save(list.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const field = 'h-8 rounded-lg border border-white/10 bg-black/30 px-2 text-xs outline-none focus:border-gold';

  return (
    <div>
      <SectionTitle right={<button onClick={() => save([...list, { id: uid(), key: 'atkPct', value: 0, target: 'team' }])} className="rounded-full border border-white/15 px-3 py-1 text-xs hover:border-gold">{ui.addCustomBuff}</button>}>
        {ui.customBuffs}
      </SectionTitle>
      <p className="-mt-1 mb-3 text-xs text-muted">{ui.customBuffsHint}</p>
      <ul className="space-y-2">
        {list.map((x) => (
          <li key={x.id} className="grid grid-cols-[1fr_auto] gap-2 rounded-lg bg-black/25 p-3">
            <input value={x.label ?? ''} placeholder={ui.customName} aria-label={ui.customName} onChange={(e) => patch(x.id, { label: e.target.value })} className={field} />
            <button onClick={() => save(list.filter((y) => y.id !== x.id))} aria-label={ui.remove} className="px-2 text-muted hover:text-fusion">×</button>
            <div className="col-span-2 flex flex-wrap gap-2">
              <select value={x.key} aria-label={ui.customStat} onChange={(e) => patch(x.id, { key: e.target.value as ModKey })} className={`${field} min-w-0 flex-1`}>
                {CUSTOM_KEYS.map((k) => <option key={k} value={k}>{modLabel(k)}</option>)}
              </select>
              <input type="number" step="0.1" value={x.value} aria-label={ui.customValue} onChange={(e) => patch(x.id, { value: Number(e.target.value) })} className={`${field} tabular w-20 text-right`} />
            </div>
            <div className="col-span-2 flex flex-wrap gap-2">
              <select value={String(x.target)} aria-label={ui.customWho} onChange={(e) => patch(x.id, { target: e.target.value === 'team' ? 'team' : Number(e.target.value) })} className={`${field} min-w-0 flex-1`}>
                <option value="team">{ui.wholeTeam}</option>
                {team.members.map((m) => <option key={m} value={m}>{char(m).name}</option>)}
              </select>
            </div>
            <div className="col-span-2 flex flex-wrap gap-2">
              <select value={x.on ?? ''} aria-label={ui.customWhen} onChange={(e) => patch(x.id, { on: (e.target.value || undefined) as GameEvent | undefined, seconds: x.seconds ?? 10 })} className={`${field} min-w-0 flex-1`}>
                <option value="">{ui.customAlways}</option>
                {TRIGGERS.map((ev) => <option key={ev} value={ev}>{ui.customAfter(EVENT_LABEL[ev])}</option>)}
              </select>
              {x.on && (
                <label className="flex items-center gap-1 text-xs text-muted">
                  <input type="number" min={0} step="0.5" value={x.seconds ?? 10} aria-label={ui.customSeconds} onChange={(e) => patch(x.id, { seconds: Math.max(0, Number(e.target.value)) })} className={`${field} tabular w-16 text-right`} />
                  {ui.customSeconds}
                </label>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

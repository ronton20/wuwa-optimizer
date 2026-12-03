import type { ActionEvent } from '../../../engine/rotation/machine';
import type { ModKey } from '../../../engine/types';
import { EVENT_LABEL, useBuilds, type CustomBuff, type Team } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { modLabel } from '../../lib/effectText';
import { Button, CloseButton, Input, SectionTitle, Select } from '../../components';
import { char, uid } from './rotationUi';

const CUSTOM_KEYS: ModKey[] = [
  'atkPct', 'hpPct', 'defPct', 'atk', 'critRate', 'critDmg', 'dmgAll', 'dmgGlacio', 'dmgFusion', 'dmgElectro', 'dmgAero', 'dmgSpectro', 'dmgHavoc',
  'dmgBasic', 'dmgHeavy', 'dmgSkill', 'dmgLib', 'dmgIntro', 'dmgEcho', 'amplify', 'resShred', 'defIgnore',
];
// Forte has no wording the rotation's timing reads back, so it isn't offered
const TRIGGERS: ActionEvent[] = ['basic', 'heavy', 'skill', 'liberation', 'echo', 'intro', 'outro', 'tuneBreak'];

/** Buffs the game data doesn't know (ToA floor buffs etc.): stat, value, who, and always / for N s after an action. */
export function CustomBuffs({ team }: { team: Team }) {
  const updateTeam = useBuilds((s) => s.updateTeam);
  const list = team.custom ?? [];
  const save = (next: CustomBuff[]) => updateTeam(team.id, (t) => ({ ...t, custom: next }));
  const patch = (id: string, p: Partial<CustomBuff>) => save(list.map((x) => (x.id === id ? { ...x, ...p } : x)));

  return (
    <div>
      <SectionTitle right={<Button size="sm" onClick={() => save([...list, { id: uid(), key: 'atkPct', value: 0, target: 'team' }])}>{ui.addCustomBuff}</Button>}>
        {ui.customBuffs}
      </SectionTitle>
      <p className="-mt-1 mb-3 text-xs text-muted">{ui.customBuffsHint}</p>
      <ul className="space-y-2">
        {list.map((x) => (
          <li key={x.id} className="grid grid-cols-[1fr_auto] gap-2 rounded-lg bg-black/25 p-3">
            <Input size="sm" value={x.label ?? ''} placeholder={ui.customName} aria-label={ui.customName} onChange={(e) => patch(x.id, { label: e.target.value })} />
            <CloseButton size="sm" label={ui.remove} onClick={() => save(list.filter((y) => y.id !== x.id))} />
            <div className="col-span-2 flex flex-wrap gap-2">
              <Select size="sm" value={x.key} aria-label={ui.customStat} onChange={(e) => patch(x.id, { key: e.target.value as ModKey })} className="flex-1">
                {CUSTOM_KEYS.map((k) => <option key={k} value={k}>{modLabel(k)}</option>)}
              </Select>
              <Input size="sm" type="number" step="0.1" value={x.value} aria-label={ui.customValue} onChange={(e) => patch(x.id, { value: Number(e.target.value) })} className="w-20" />
            </div>
            <div className="col-span-2 flex flex-wrap gap-2">
              <Select size="sm" value={String(x.target)} aria-label={ui.customWho} onChange={(e) => patch(x.id, { target: e.target.value === 'team' ? 'team' : Number(e.target.value) })} className="flex-1">
                <option value="team">{ui.wholeTeam}</option>
                {team.members.map((m) => <option key={m} value={m}>{char(m).name}</option>)}
              </Select>
            </div>
            <div className="col-span-2 flex flex-wrap gap-2">
              <Select size="sm" value={x.on ?? ''} aria-label={ui.customWhen} onChange={(e) => patch(x.id, { on: (e.target.value || undefined) as ActionEvent | undefined, seconds: x.seconds ?? 10 })} className="flex-1">
                <option value="">{ui.customAlways}</option>
                {TRIGGERS.map((ev) => <option key={ev} value={ev}>{ui.customAfter(EVENT_LABEL[ev])}</option>)}
              </Select>
              {x.on && (
                <label className="flex items-center gap-1 text-xs text-muted">
                  <Input size="sm" type="number" min={0} step="0.5" value={x.seconds ?? 10} aria-label={ui.customSeconds} onChange={(e) => patch(x.id, { seconds: Math.max(0, Number(e.target.value)) })} className="w-16" />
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

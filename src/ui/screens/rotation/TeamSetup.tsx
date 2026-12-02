import { useState } from 'react';
import type { Build } from '../../../engine/types';
import { useBuilds, type Team } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { CharacterAvatar, Chip, SectionTitle } from '../../components';
import { BuffsTab } from './BuffsTab';
import { CustomBuffs } from './CustomBuffs';
import { char } from './rotationUi';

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
          {team.members.map((m) => (
            <Chip key={m} role="tab" selected={m === member} onClick={() => setWho(m)} className="!gap-2 py-1 pl-1 pr-3">
              <CharacterAvatar id={m} className="h-6 w-6" />
              {char(m).name}
            </Chip>
          ))}
        </div>
        {builds[member] && <BuffsTab build={builds[member]} onSet={setCondition} rotation />}
      </div>
      <CustomBuffs team={team} />
    </div>
  );
}

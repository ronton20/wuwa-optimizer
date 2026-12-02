import { useState } from 'react';
import data from '../../../data/current';
import { useBuilds, useMyCharacters, type Team } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { img } from '../../lib/theme';
import { Button, IconSelect, Input } from '../../components';

/** New / edit team: a name and up to three members. */
export function TeamEditor({ team, onDone }: { team: Partial<Team>; onDone: () => void }) {
  const mine = useMyCharacters();
  const saveTeam = useBuilds((s) => s.saveTeam);
  const [name, setName] = useState(team.name ?? '');
  const [members, setMembers] = useState<(number | null)[]>([0, 1, 2].map((i) => team.members?.at(i) ?? null));
  const picked = members.filter((m): m is number => m !== null);
  // my Resonators first; anyone else gets a fresh build when the team is saved
  const options = (slot: number) => {
    const taken = members.filter((m, i) => i !== slot && m !== null);
    const all = [...data.characters].filter((c) => !taken.includes(c.id)).sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));
    return [
      ...all.filter((c) => mine.includes(c.id)).map((c) => ({ value: String(c.id), label: c.name, icon: img(`char:${c.id}`), hint: c.element, group: 'Your Resonators' })),
      ...all.filter((c) => !mine.includes(c.id)).map((c) => ({ value: String(c.id), label: c.name, icon: img(`char:${c.id}`), hint: c.element, group: 'Others' })),
    ];
  };
  const auto = picked.map((m) => data.characters.find((c) => c.id === m)?.name).join(' / ');

  return (
    <div className="rounded-2xl border border-gold/40 bg-black/30 p-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,1fr))]">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={auto || 'Team name'} aria-label="Team name" className="h-10" />
        {members.map((m, i) => (
          <IconSelect key={i} ariaLabel={`Member ${i + 1}`} iconShape="round" searchable placeholder={`Member ${i + 1}`}
            value={m === null ? '' : String(m)} options={options(i)}
            onChange={(v) => setMembers(members.map((x, j) => (j === i ? (v ? Number(v) : null) : x)))} />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <Button variant="primary" disabled={picked.length < 2} onClick={() => { saveTeam({ id: team.id, name: name || auto, members: picked }); onDone(); }} className="!px-5">Save team</Button>
        <Button variant="ghost" onClick={onDone} className="!px-0">Cancel</Button>
        <span className="text-xs text-muted">{ui.teamEditorHint}</span>
      </div>
    </div>
  );
}

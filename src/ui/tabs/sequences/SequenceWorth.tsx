import { useMemo } from 'react';
import data from '../../../data/current';
import { useBuild, useBuilds } from '../../../state/buildStore';
import { rotationDps, teamRotation } from '../../../state/rotationDps';
import { ui } from '../../../strings/en';
import { Bar, SectionTitle } from '../../components';

const fmt = (n: number) => Math.round(n).toLocaleString();

/** Each of the Resonator's teams with a rotation: its DPS with them at S0…S6, and what each node adds. */
export function SequenceWorth({ characterId, focus, onFocus }: { characterId: number; focus: number; onFocus: (n: number) => void }) {
  const build = useBuild(characterId);
  const teams = useBuilds((s) => s.teams);
  const rotations = useBuilds((s) => s.rotations);
  const builds = useBuilds((s) => s.builds);
  const name = data.characters.find((x) => x.id === characterId)!.name;
  const rows = useMemo(() => teams.filter((t) => t.members.includes(characterId)).flatMap((t) => {
    const r = teamRotation(t, rotations);
    if (!r) return [];
    const dps = Array.from({ length: 7 }, (_, n) => rotationDps(t, r, builds, { ...build, sequence: n }).dps);
    return [{ team: t, rotation: r.name, dps }];
  }), [teams, rotations, builds, build, characterId]);

  return (
    <div>
      <SectionTitle>{ui.seqWorth}</SectionTitle>
      {!rows.length ? <p className="text-sm text-muted">{ui.seqWorthNone}</p> : (
        <div className="space-y-4">
          <p className="text-xs text-muted">{ui.seqWorthHint(name)}</p>
          {rows.map(({ team, rotation, dps }) => {
            const max = Math.max(...dps) || 1;
            return (
              <div key={team.id} className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="mb-2 flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate">{team.name}</span>
                  <span className="truncate text-xs text-muted">{rotation}</span>
                </div>
                <ul className="space-y-1">
                  {dps.map((v, n) => {
                    const gain = n > 0 && dps[n - 1] > 0 ? (v / dps[n - 1] - 1) * 100 : null;
                    const lit = n <= build.sequence;
                    return (
                      <li key={n} onMouseEnter={() => n > 0 && onFocus(n)} title={`S${n}: ${fmt(v)} DPS`}
                        className={`grid grid-cols-[1.75rem_minmax(0,1fr)_4.5rem_3.25rem] items-center gap-2 rounded px-1 text-xs ${n === focus ? 'bg-white/5' : ''}`}>
                        <span className={`font-display ${lit ? 'text-ink' : 'text-muted'}`}>S{n}</span>
                        <Bar value={v / max} opacity={lit ? 1 : 0.45} className="h-2.5 rounded-r bg-white/5" fillClassName="rounded-r" />
                        <span className="tabular text-right">{fmt(v)}</span>
                        <span className="tabular text-right text-muted">{gain == null ? '' : `${gain >= 0 ? '+' : ''}${gain.toFixed(1)}%`}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

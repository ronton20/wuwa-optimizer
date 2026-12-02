import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import data from '../../../data/current';
import { useBuilds, type Team } from '../../../state/buildStore';
import { rotationDps, teamRotation } from '../../../state/rotationDps';
import { ui } from '../../../strings/en';
import { ELEMENT_COLOR } from '../../lib/theme';
import { Button, CharacterAvatar, SectionTitle } from '../../components';
import { TeamEditor } from './TeamEditor';

/** Named teams of three. Saving a team points each member's teammates at the other two, following their builds. */
export function TeamsSection() {
  const teams = useBuilds((s) => s.teams);
  const mainTeam = useBuilds((s) => s.mainTeam);
  const rotations = useBuilds((s) => s.rotations);
  const builds = useBuilds((s) => s.builds);
  const { select, deleteTeam, setMainTeam, showTeam } = useBuilds.getState();
  const [editing, setEditing] = useState<Partial<Team> | null>(null);
  // each team's DPS in the rotation it's measured by
  const dps = useMemo(() => Object.fromEntries(teams.map((t) => {
    const r = teamRotation(t, rotations);
    return [t.id, r && { name: r.name, dps: rotationDps(t, r, builds).dps }];
  })), [teams, rotations, builds]);

  return (
    <section>
      <SectionTitle page right={!editing && <Button size="sm" onClick={() => setEditing({ name: '', members: [] })} className="!px-4">+ New team</Button>}>
        Your Teams
      </SectionTitle>

      <AnimatePresence initial={false}>
        {editing && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-4 overflow-hidden">
            <TeamEditor team={editing} onDone={() => setEditing(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      {teams.length === 0 && !editing ? (
        <p className="text-sm text-muted">{ui.teamsEmpty}</p>
      ) : (
        <ul className="-m-1 grid max-h-[30rem] gap-3 overflow-y-auto p-1 scroll-thin sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <li key={t.id} className={`group relative rounded-2xl border bg-black/25 p-4 transition ${t.id === mainTeam ? 'border-gold/60' : 'border-white/10 hover:border-white/25'}`}>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {t.members.map((m) => {
                    const c = data.characters.find((x) => x.id === m);
                    return c && (
                      <button key={m} onClick={() => select(m)} title={`Open ${c.name}`} className="relative rounded-full transition hover:z-10 hover:scale-110">
                        <CharacterAvatar id={m} alt={c.name} className="h-12 w-12 border-2 border-night-900 bg-night-800"
                          style={{ boxShadow: `0 0 0 2px color-mix(in oklab, ${ELEMENT_COLOR[c.element]} 70%, transparent)` }} />
                      </button>
                    );
                  })}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display tracking-wide">{t.name}</div>
                  <div className="truncate text-xs text-muted">{t.members.map((m) => data.characters.find((c) => c.id === m)?.name).join(' · ')}</div>
                </div>
                <button onClick={() => setMainTeam(t.id === mainTeam ? null : t.id)} title={t.id === mainTeam ? 'Main team' : 'Make main team'} aria-pressed={t.id === mainTeam}
                  className={`text-lg leading-none transition ${t.id === mainTeam ? 'text-gold' : 'text-muted/50 hover:text-gold'}`}>★</button>
              </div>
              <button onClick={() => showTeam(t.id)} className="mt-3 block w-full rounded-xl bg-black/25 px-3 py-2 text-left transition hover:bg-black/40">
                {dps[t.id] ? (
                  <>
                    <div className="font-display text-2xl text-gold-soft tabular">{Math.round(dps[t.id]!.dps).toLocaleString()} <span className="text-xs text-muted">{ui.dps}</span></div>
                    <div className="truncate text-xs text-muted">{dps[t.id]!.name}</div>
                  </>
                ) : <div className="text-sm text-muted">{ui.noRotationYet}</div>}
              </button>
              <div className="mt-3 flex items-center gap-3 text-xs text-muted">
                <Button size="xs" onClick={() => showTeam(t.id)} className="hover:text-ink">{ui.openRotation}</Button>
                <Button size="xs" variant="gold" onClick={() => showTeam(t.id, 'optimize')}>{ui.optimizeBuilds}</Button>
                <button onClick={() => setEditing(t)} className="ml-auto hover:text-ink">Edit</button>
                <button onClick={() => { if (confirm(`Delete ${t.name}? The builds stay.`)) deleteTeam(t.id); }} className="hover:text-fusion">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

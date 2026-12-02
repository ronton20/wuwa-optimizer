import { useCallback, useMemo, useRef, useState } from 'react';
import { useBuild, useBuilds, useSavedFor } from '../../state/buildStore';
import { rotationDps, rotationFor } from '../../state/rotationDps';
import { ui } from '../../strings/en';
import { Button, Input, Popover } from '../components';
import { useDismiss } from '../hooks/useDismiss';

/** "Builds" popover: save the current build under a name, load / echoes-only / rename / delete saved ones, each with its team rotation DPS. */
export function BuildsMenu({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const saved = useSavedFor(characterId);
  const { saveAs, loadSaved, renameSaved, deleteSaved, teams, mainTeam, rotations, builds } = useBuilds();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(open, useCallback(() => setOpen(false), []), box);
  // each saved build in this Resonator's team rotation, next to the current build (only while the menu is open)
  const dps = useMemo(() => {
    const found = open ? rotationFor(characterId, { teams, mainTeam, rotations }) : undefined;
    if (!found) return undefined;
    return {
      live: rotationDps(found.team, found.rotation, builds).dps,
      of: Object.fromEntries(saved.map((s) => [s.id, rotationDps(found.team, found.rotation, builds, s.build).dps])),
    };
  }, [open, characterId, teams, mainTeam, rotations, builds, saved]);

  const save = () => { saveAs(name || `Build ${saved.length + 1}`, build); setName(''); };

  return (
    <div ref={box} className="relative">
      <Button onClick={() => setOpen((o) => !o)} aria-expanded={open} className={`flex h-9 items-center gap-2 ${open ? '!border-[var(--accent)]' : ''}`}>
        {ui.builds}
        {saved.length > 0 && <span className="rounded-full bg-white/10 px-1.5 text-[0.6875rem] tabular">{saved.length}</span>}
      </Button>
      <Popover open={open} className="w-[min(92vw,23.75rem)] p-3">
        <div className="mb-1 text-[0.6875rem] uppercase tracking-widest text-muted">{ui.saveAs}</div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={ui.savePlaceholder} maxLength={40} className="flex-1" />
          <Button type="submit" variant="primary" shape="box">{ui.save}</Button>
        </form>

        <div className="my-3 h-px bg-white/10" />
        {saved.length === 0 ? <p className="text-xs text-muted">{ui.noSaved}</p> : (
          <>
            {dps && <p className="mb-2 text-[0.6875rem] text-muted">{ui.savedDpsHint(Math.round(dps.live).toLocaleString())}</p>}
            <ul className="max-h-[50vh] space-y-2 overflow-y-auto pr-1 scroll-thin">
              {saved.map((s) => (
                <li key={s.id} className="rounded-lg border border-white/10 p-2">
                  <div className="mb-1.5 flex items-center gap-2">
                    {editing === s.id ? (
                      <Input autoFocus defaultValue={s.name} maxLength={40} onBlur={(e) => { renameSaved(s.id, e.target.value); setEditing(null); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} className="flex-1 !py-0.5" />
                    ) : (
                      <button className="min-w-0 flex-1 truncate text-left text-sm" title={ui.rename} onClick={() => setEditing(s.id)}>
                        {s.name}
                      </button>
                    )}
                    <span className="shrink-0 text-[0.625rem] text-muted">S{s.build.sequence} · {new Date(s.savedAt).toLocaleDateString()}</span>
                  </div>
                  {dps && <SavedDps dps={dps.of[s.id]} live={dps.live} />}
                  <div className="flex flex-wrap gap-1.5">
                    <Button size="xs" onClick={() => loadSaved(s.id, 'all')}>{ui.load}</Button>
                    <Button size="xs" onClick={() => loadSaved(s.id, 'echoes')}>{ui.echoesOnly}</Button>
                    <Button size="xs" variant="danger" className="ml-auto" onClick={() => { if (confirm(`${ui.delete} "${s.name}"?`)) deleteSaved(s.id); }}>{ui.delete}</Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Popover>
    </div>
  );
}

/** A saved build's rotation DPS and how it compares with the current build. */
function SavedDps({ dps, live }: { dps: number; live: number }) {
  const d = live ? (dps / live - 1) * 100 : 0;
  return (
    <div className="mb-1.5 flex items-baseline gap-2 text-xs">
      <span className="tabular text-gold-soft">{Math.round(dps).toLocaleString()}</span>
      <span className="text-[0.625rem] text-muted">{ui.dps}</span>
      <span className={`tabular text-[0.6875rem] ${Math.abs(d) < 0.05 ? 'text-muted' : d > 0 ? 'text-aero' : 'text-[#ff6b8b]'}`}>
        {Math.abs(d) < 0.05 ? '±0%' : `${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(1)}%`}
      </span>
    </div>
  );
}

import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import data from '../../../data/current';
import type { MachineState } from '../../../engine/rotation/machine';
import { machineFor } from '../../../engine/rotation/machineFor';
import { maxEnergyOf, simulate, type Rotation, type RotationStep } from '../../../engine/rotation/sim';
import { teamBuild, useBuilds } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { ELEMENT_COLOR } from '../../lib/theme';
import { BackButton, Button, Modal, SectionTitle, Segmented, Select } from '../../components';
import { AccountMenu } from '../../account/AccountMenu';
import { EnemyTab } from './EnemyTab';
import { OptimizeTab } from './OptimizeTab';
import { Palette } from './Palette';
import { StepDetail } from './StepDetail';
import { Strip } from './Strip';
import { Summary } from './Summary';
import { TeamSetup } from './TeamSetup';
import { Timeline } from './Timeline';
import { char, ColorCtx, moved, SLOT, uid } from './rotationUi';

/** One team's rotation: press skills per Resonator, see each move's damage, Concerto, buffs that were up, and the DPS. */
export function RotationScreen({ teamId }: { teamId: string }) {
  const team = useBuilds((s) => s.teams.find((t) => t.id === teamId));
  const allRotations = useBuilds((s) => s.rotations);
  const rotations = useMemo(() => allRotations.filter((r) => r.teamId === teamId), [allRotations, teamId]);
  const builds = useBuilds((s) => s.builds);
  const { showTeam, saveRotation, deleteRotation, select, updateTeam } = useBuilds.getState();
  const [rotId, setRotId] = useState<string | null>(team?.rotation ?? null);
  const [panel, setPanel] = useState(useBuilds.getState().teamPanel);
  const [optFor, setOptFor] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const members = useMemo(() => team?.members ?? [], [team]);
  const color = useCallback((id: number) => { const i = members.indexOf(id); return i > 0 ? SLOT[i] : ELEMENT_COLOR[char(id).element]; }, [members]);
  const memberBuilds = useMemo(() => Object.fromEntries(members.map((m) => [m, teamBuild(m, members, builds, team)])), [members, builds, team]);
  const [fresh] = useState<Rotation>(() => ({ id: uid(), name: 'Rotation 1', teamId, steps: [], freezeLiberation: true }));
  const rot: Rotation = rotations.find((r) => r.id === rotId) ?? rotations[0] ?? fresh;
  const result = useMemo(() => simulate(rot, memberBuilds, data), [rot, memberBuilds]);

  if (!team) {
    return (
      <div className="py-20 text-center text-muted">
        This team no longer exists. <button className="text-gold underline" onClick={() => showTeam(null)}>{ui.back}</button>
      </div>
    );
  }

  // the rotation shown is the one the team is measured by
  const pick = (id: string | null) => { setRotId(id); updateTeam(teamId, (t) => ({ ...t, rotation: id ?? undefined })); };
  const save = (patch: Partial<Rotation>) => { const next = { ...rot, ...patch }; saveRotation(next); if (next.id !== rotId) pick(next.id); };
  const setSteps = (steps: RotationStep[]) => save({ steps });
  const insertAt = selected === null ? rot.steps.length : selected + 1;
  const add = (charId: number, button: string) => {
    setSteps([...rot.steps.slice(0, insertAt), { char: charId, button }, ...rot.steps.slice(insertAt)]);
    if (selected !== null) setSelected(insertAt);
  };
  const remove = (i: number) => { setSteps(rot.steps.filter((_, j) => j !== i)); setSelected(null); };
  // right-click: keep the selected step selected (its index moves up when an earlier one goes)
  const moveStep = (from: number, to: number) => {
    const order = moved(rot.steps.length, from, to);
    setSteps(order.map((k) => rot.steps[k]));
    setHover(null);
    setSelected((sel) => (sel === null ? null : order.indexOf(sel)));
  };
  const removeAt = (i: number) => { setSteps(rot.steps.filter((_, j) => j !== i)); setHover(null); setSelected((sel) => (sel === null || sel === i ? null : sel > i ? sel - 1 : sel)); };
  const shift = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= rot.steps.length) return;
    const s = [...rot.steps]; [s[i], s[j]] = [s[j], s[i]];
    setSteps(s); setSelected(j);
  };
  const patchStep = (i: number, patch: Partial<RotationStep>) => setSteps(rot.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const newRotation = () => { const r = { id: uid(), name: `Rotation ${rotations.length + 1}`, teamId, steps: [], freezeLiberation: true }; saveRotation(r); pick(r.id); setSelected(null); };

  // where the next move goes: each Resonator's state, Concerto and Energy at that point
  const before = result.states[insertAt - 1];
  const lastChar = rot.steps[insertAt - 1]?.char;
  const lastMove = (m: number) => [...result.moves].reverse().find((x) => x.char === m && x.step < insertAt);
  // with full Concerto, switching in plays the Intro first: show the others as they'll be after it
  const introNext = lastChar !== undefined && (lastMove(lastChar)?.concerto ?? 0) >= 100;
  const stateAt = (m: number): MachineState => {
    const mc = machineFor(m, data, memberBuilds[m]?.sequence ?? 0, memberBuilds[m]?.conditions);
    const s = before?.get(m) ?? mc.initial();
    if (lastChar === undefined || lastChar === m) return s;
    const out = mc.swappedOut(s);
    return introNext ? mc.press(out, 'intro').state : out;
  };

  const accent = color(members[0] ?? 0);
  return (
    <ColorCtx.Provider value={color}>
    <div style={{ '--accent': accent } as CSSProperties} className="relative space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-center gap-3">
        <BackButton onClick={() => showTeam(null)} />
        <h1 className="font-display text-2xl font-semibold tracking-wide">{team.name}</h1>
        <span className="flex gap-2 text-sm text-muted">
          {members.map((m, i) => <button key={m} onClick={() => select(m)} className="hover:text-ink" title={`Open ${char(m).name}'s build`}>{i > 0 && '· '}{char(m).name}</button>)}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2 text-sm">
          <Select round value={rot.id} onChange={(e) => { pick(e.target.value); setSelected(null); }} aria-label="Rotation" className="!px-3 !border-white/15">
            {!rotations.some((r) => r.id === rot.id) && <option value={rot.id}>{rot.name}</option>}
            {rotations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </Select>
          <Button onClick={() => { const n = prompt('Rotation name', rot.name); if (n) save({ name: n.trim() || rot.name }); }} className="text-muted hover:text-ink">Rename</Button>
          <Button onClick={newRotation} className="text-muted hover:text-ink">+ New</Button>
          {rotations.some((r) => r.id === rot.id) && (
            <Button variant="danger" onClick={() => { if (confirm(`Delete ${rot.name}?`)) { deleteRotation(rot.id); pick(null); setSelected(null); } }}>Delete</Button>
          )}
          <span className="mx-1 h-5 w-px bg-white/15" />
          <Button onClick={() => setPanel('enemy')} className="text-muted hover:text-ink">{ui.teamEnemy}</Button>
          <Button variant="gold" onClick={() => setPanel('optimize')}>{ui.optimizeBuilds}</Button>
          <AccountMenu />
        </div>
      </div>

      <Modal open={panel === 'enemy'} onClose={() => setPanel(null)} title={`${ui.teamEnemy} · ${team.name}`}>
        <EnemyTab enemy={team.enemy} onChange={(enemy) => updateTeam(teamId, (t) => ({ ...t, enemy }))} />
      </Modal>
      <Modal open={panel === 'optimize'} onClose={() => setPanel(null)} title={`${ui.optimizeBuilds} · ${team.name}`} wide>
        <p className="mb-4 text-xs text-muted">{ui.optimizeNow}</p>
        <div className="mb-4">
          <Segmented options={members.map((m) => char(m).name)} value={Math.max(0, members.indexOf(optFor ?? members[0]))} onChange={(i) => setOptFor(members[i])} label={ui.optimizeBuilds} />
        </div>
        {memberBuilds[optFor ?? members[0]] && <OptimizeTab key={optFor ?? members[0]} build={memberBuilds[optFor ?? members[0]]} />}
      </Modal>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
      <div className="min-w-0 space-y-6">
      <Summary result={result} members={members} rot={rot} onSave={save} />

      {/* palette */}
      <section>
        <SectionTitle>Add a move</SectionTitle>
        <p className="-mt-1 mb-3 text-xs text-muted">
          {selected === null ? 'Moves go to the end of the rotation.' : `Moves go after #${selected + 1}.`} Each button adds what it does in the game at that point; switching Resonators adds Outro and Intro when Concerto is full.
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {members.map((m) => (
            <Palette key={m} charId={m} build={memberBuilds[m]} state={stateAt(m)} afterIntro={introNext && lastChar !== m} last={lastMove(m)} startConcerto={rot.fullConcerto ? 100 : 0} startEnergy={result.energies[insertAt - 1]?.get(m) ?? (rot.emptyEnergy ? 0 : maxEnergyOf(char(m)))}
              onPress={(b) => add(m, b)} />
          ))}
        </div>
      </section>

      {/* the rotation strip */}
      <section>
        <SectionTitle right={rot.steps.length > 0 && (
          <Button variant="ghost" size="xs" onClick={() => { if (confirm('Clear every move?')) { setSteps([]); setSelected(null); } }} className="!px-0 hover:!text-fusion">Clear</Button>
        )}>Rotation</SectionTitle>
        {rot.steps.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-muted">Press skills above, in order. Pressing Basic Attack three times is Stage 1, 2 and 3.</p>
        ) : (
          <Strip rot={rot} result={result} builds={memberBuilds} selected={selected} hover={hover} onSelect={(i) => setSelected(selected === i ? null : i)} onHover={setHover} onRemove={removeAt} onMove={moveStep} />
        )}
        <AnimatePresence initial={false}>
          {selected !== null && rot.steps[selected] && (
            <motion.div key="detail" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <StepDetail i={selected} step={rot.steps[selected]} moves={result.moves.filter((m) => m.step === selected)} freeze={!!rot.freezeLiberation}
                swap={result.swaps[selected]}
                onPatch={(p) => patchStep(selected, p)} onRemove={() => remove(selected)} onShift={(d) => shift(selected, d)} onClose={() => setSelected(null)} />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {rot.steps.length > 0 && <Timeline result={result} members={members} hover={hover} onHover={setHover} onSelect={setSelected} onRemove={removeAt} />}
      </div>
      <aside className="glass h-fit rounded-2xl p-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto scroll-thin">
        <TeamSetup team={team} builds={memberBuilds} />
      </aside>
      </div>
    </div>
    </ColorCtx.Provider>
  );
}

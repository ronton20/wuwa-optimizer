import type { Rotation } from '../engine/rotation/sim';
import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import data from '../data/current';
import { signatureOf } from '../engine/resonators';
import type { ActionEvent } from '../engine/rotation/machine';
import type { Build, EchoPiece, Effect, Enemy, ModKey, Teammate } from '../engine/types';

/** Starting build for a character nobody has built yet: S0, signature weapon (or a 5★ of its type) at R1, no echoes. */
export function defaultBuild(characterId: number): Build {
  const c = data.characters.find((x) => x.id === characterId)!;
  const w = signatureOf(c.name, data) ?? data.weapons.find((x) => x.type === c.weaponType && x.rarity === 5) ?? data.weapons.find((x) => x.type === c.weaponType)!;
  return { characterId, sequence: 0, skillLevels: {}, weapon: { id: w.id, rank: 1 }, echoes: [], conditions: {} };
}

export type Builds = Record<number, Build>;

/** Attaches my own builds to linked teammates (one level deep: a teammate's own team is left out). */
export function linkTeam(b: Build, builds: Builds): Build {
  if (!b.team?.some((t) => t?.linked)) return b;
  return { ...b, team: b.team.map((t) => (t?.linked && builds[t.characterId] ? { ...t, build: { ...builds[t.characterId], team: undefined } } : t)) };
}

/**
 * A team member's build as the rotation sees it: their teammates are the other team members
 * (kept as set if the build already has them, otherwise following my builds).
 */
export function teamBuild(id: number, members: number[], builds: Builds, of?: Pick<Team, 'conditions' | 'enemy' | 'custom'>): Build {
  const b = builds[id] ?? defaultBuild(id);
  const others = members.filter((m) => m !== id);
  const has = (m: number) => b.team?.some((t) => t?.characterId === m);
  const team = others.every(has) ? b.team : [0, 1].map((i) => (others.at(i) !== undefined ? (b.team?.find((t) => t?.characterId === others[i]) ?? linkedMate(others[i], builds)) : null));
  // the team's own toggles / enemy / custom buffs on top; the build's own stay the defaults (older saves kept them there)
  const custom = (of?.custom ?? []).filter((x) => x.value && (x.target === 'team' || x.target === id)).map(customEffect);
  return linkTeam({
    ...b, team,
    conditions: { ...b.conditions, ...of?.conditions?.[id] },
    // in a team only the team's enemy counts (missing = the default)
    ...(of ? { enemy: of.enemy } : {}),
    ...(custom.length ? { extra: custom } : {}),
  }, builds);
}

/** A buff the player adds to a team (ToA floor buffs…): always on, or for some seconds after an action of its target. */
export interface CustomBuff {
  id: string;
  key: ModKey;
  /** percent, or flat for flat stats (as the Buffs tab shows it) */
  value: number;
  /** one Resonator, or every member (each from their own action) */
  target: number | 'team';
  on?: ActionEvent;
  seconds?: number;
  label?: string;
}

/** The action names the rotation's timing reads back from a condition's label ("After Resonance Liberation"). */
export const EVENT_LABEL: Record<ActionEvent, string> = {
  basic: 'Basic Attack', heavy: 'Heavy Attack', skill: 'Resonance Skill', liberation: 'Resonance Liberation',
  echo: 'Echo Skill', intro: 'Intro Skill', outro: 'Outro Skill', forte: 'Forte Circuit', tuneBreak: 'Tune Break',
};

/** As an effect: a timed one is a toggle "After <action>" whose text says "for Ns", so the rotation times it like any other. */
export function customEffect(x: CustomBuff): Effect {
  const name = x.label?.trim() || 'Custom buff';
  const timed = x.on && x.seconds ? ` for ${x.seconds}s after ${EVENT_LABEL[x.on]}` : '';
  return {
    id: `custom.${x.id}`, group: 'team', source: `Custom · ${name}`, text: `${name}${timed}`,
    mods: [{ key: x.key, value: x.value }],
    ...(timed ? { condition: { kind: 'toggle' as const, label: `After ${EVENT_LABEL[x.on!]}`, default: true } } : {}),
  };
}

/** Never store an attached build: the teammate keeps following my build of that Resonator. */
function strip(b: Build): Build {
  if (!b.team?.some((t) => t?.build)) return b;
  return { ...b, team: b.team.map((t) => { if (!t?.build) return t; const rest = { ...t }; delete rest.build; return rest; }) };
}

/** A named team of three of my Resonators, with the fight it's set up for. */
export interface Team {
  id: string; name: string; members: number[];
  /** per member: toggles / stack counts for this team (over the build's own) */
  conditions?: Record<number, Build['conditions']>;
  enemy?: Enemy;
  custom?: CustomBuff[];
  /** the rotation that stands for the team (missing = its first with moves) */
  rotation?: string;
}

/** Teammate entry that follows my build of that Resonator. */
export const linkedMate = (characterId: number, builds: Builds, prev?: Teammate | null): Teammate =>
  ({ ...(prev?.characterId === characterId ? prev : { custom: [] }), characterId, sequence: builds[characterId]?.sequence ?? 0, linked: true });

/** A named copy of a build ("Crit set", "ER set"…), kept alongside the live build. */
export interface SavedBuild { id: string; name: string; build: Build; savedAt: number }

/**
 * Echo bank: one inventory, like the game. Echoes on builds are the equipped ones; `bank` holds the spare ones.
 * Equipping moves an echo (from the bank or another build), and whatever it replaces goes back to the bank.
 */
export interface BankEcho extends EchoPiece { id: string }
/** where an echo to equip comes from: the bank, another build's slot, or a new one */
export type EchoSource = { bank: string } | { char: number; slot: number } | { piece: EchoPiece };
type History = { builds: Builds; bank: BankEcho[] };


interface State {
  builds: Builds;
  activeId: number | null;
  past: History[];
  future: History[];
  bank: BankEcho[];
  /**
   * Put an echo in a build's slot (a cost check is the caller's). The one it replaces goes where the new one came from
   * (swapped with another build's slot, like the game) or to the bank.
   */
  equip: (characterId: number, slot: number, from: EchoSource) => void;
  /** take an echo off a build into the bank */
  unequip: (characterId: number, slot: number) => void;
  addToBank: (pieces: EchoPiece[]) => void;
  discardEcho: (id: string) => void;
  editBankEcho: (id: string, piece: EchoPiece) => void;
  saved: SavedBuild[];
  /** a build opened from a share link: edited in place of the character's own build until kept or discarded */
  shared: Build | null;
  select: (id: number | null) => void;
  update: (id: number, fn: (b: Build) => Build) => void;
  reset: (id: number) => void;
  undo: () => void;
  redo: () => void;
  saveAs: (name: string, build: Build) => string;
  renameSaved: (id: string, name: string) => void;
  deleteSaved: (id: string) => void;
  /** load a saved build into the live one; 'echoes' only swaps the 5 echoes */
  loadSaved: (id: string, what: 'all' | 'echoes') => void;
  openShared: (b: Build) => void;
  /** 'replace' = becomes my build for that character, 'copy' = kept as a saved build */
  keepShared: (how: 'replace' | 'copy', name?: string) => void;
  discardShared: () => void;
  /** replace everything (import) */
  importAll: (d: { builds?: Builds; bank?: BankEcho[]; saved?: SavedBuild[]; teams?: Team[]; mainTeam?: string | null; rotations?: Rotation[] }) => void;
  teams: Team[];
  mainTeam: string | null;
  /** makes a team and points each member's teammates at the other two (linked to their builds) */
  saveTeam: (team: Omit<Team, 'id'> & { id?: string }) => string;
  deleteTeam: (id: string) => void;
  setMainTeam: (id: string | null) => void;
  updateTeam: (id: string, fn: (t: Team) => Team) => void;
  /** rotations, one or more per team */
  rotations: Rotation[];
  /** team whose rotation screen is open (not stored) */
  openTeam: string | null;
  /** panel to open with it (Optimize Builds from the main page; not stored) */
  teamPanel: TeamPanel | null;
  showTeam: (id: string | null, panel?: TeamPanel) => void;
  saveRotation: (r: Rotation) => void;
  deleteRotation: (id: string) => void;
}

/** Older saves kept the enemy on each build: a team without one takes its first member's. */
export const withTeamEnemies = (teams: Team[], builds: Builds): Team[] =>
  teams.map((t) => (t.enemy ? t : { ...t, enemy: t.members.map((m) => builds[m]?.enemy).find(Boolean) }));

export type TeamPanel = 'buffs' | 'enemy' | 'optimize';

const HISTORY = 100;
const uid = () => Math.random().toString(36).slice(2, 10);

export const useBuilds = create<State>()(
  persist(
    (set, get) => {
      /** live edit with undo history */
      const commit = (builds: Builds, bank = get().bank) => {
        const { builds: prev, bank: prevBank, past } = get();
        set({ builds, bank, past: [...past.slice(-HISTORY + 1), { builds: prev, bank: prevBank }], future: [] });
      };
      /** a build's echoes as five slots (empty = null), and back (trailing empty slots dropped) */
      const slotsOf = (b: Build) => Array.from({ length: 5 }, (_, k) => b.echoes[k] ?? null);
      const trim = (e: (EchoPiece | null)[]) => { const x = [...e]; while (x.length && !x[x.length - 1]) x.pop(); return x; };
      const banked = (p: EchoPiece): BankEcho => ({ ...p, id: uid() });
      return {
        builds: {},
        activeId: null,
        past: [],
        future: [],
        bank: [],
        equip: (characterId, slot, from) => {
          const builds = { ...get().builds };
          let bank = get().bank;
          let piece: EchoPiece | undefined;
          let swap: ((old: EchoPiece) => void) | undefined;
          if ('bank' in from) {
            const x = bank.find((e) => e.id === from.bank);
            if (!x) return;
            bank = bank.filter((e) => e.id !== from.bank);
            const { id: _, ...p } = x;
            piece = p;
          } else if ('char' in from) {
            if (from.char === characterId && from.slot === slot) return;
            const src = slotsOf(builds[from.char] ?? defaultBuild(from.char));
            piece = src[from.slot] ?? undefined;
            if (!piece) return;
            src[from.slot] = null;
            const put = (e: (EchoPiece | null)[]) => { builds[from.char] = { ...(builds[from.char] ?? defaultBuild(from.char)), echoes: trim(e) }; };
            put(src);
            swap = (old) => { const again = slotsOf(builds[from.char]); again[from.slot] = old; put(again); };
          } else piece = from.piece;
          const target = builds[characterId] ?? defaultBuild(characterId);
          const slots = slotsOf(target);
          const old = slots[slot];
          slots[slot] = piece;
          builds[characterId] = { ...target, echoes: trim(slots) };
          if (old && swap) swap(old);
          else if (old) bank = [...bank, banked(old)];
          commit(builds, bank);
        },
        unequip: (characterId, slot) => {
          const b = get().builds[characterId];
          const slots = b ? slotsOf(b) : [];
          const old = slots[slot];
          if (!b || !old) return;
          slots[slot] = null;
          commit({ ...get().builds, [characterId]: { ...b, echoes: trim(slots) } }, [...get().bank, banked(old)]);
        },
        addToBank: (pieces) => commit(get().builds, [...get().bank, ...pieces.map(banked)]),
        editBankEcho: (id, piece) => commit(get().builds, get().bank.map((e) => (e.id === id ? { ...piece, id } : e))),
        discardEcho: (id) => commit(get().builds, get().bank.filter((e) => e.id !== id)),
        saved: [],
        shared: null,
        select: (id) => set({ activeId: id, ...(id ? { openTeam: null } : {}) }),
        update: (id, fn) => {
          const { builds, shared } = get();
          if (shared && shared.characterId === id) return set({ shared: strip(fn(shared)) });
          commit({ ...builds, [id]: strip(fn(builds[id] ?? defaultBuild(id))) });
        },
        reset: (id) => get().update(id, () => defaultBuild(id)),
        undo: () => {
          const { past, builds, future } = get();
          if (!past.length) return;
          set({ ...past[past.length - 1], past: past.slice(0, -1), future: [{ builds, bank: get().bank }, ...future] });
        },
        redo: () => {
          const { past, builds, future } = get();
          if (!future.length) return;
          set({ ...future[0], past: [...past, { builds, bank: get().bank }], future: future.slice(1) });
        },
        saveAs: (name, build) => {
          const id = uid();
          set({ saved: [...get().saved, { id, name: name.trim() || 'Saved build', build: structuredClone(build), savedAt: Date.now() }] });
          return id;
        },
        renameSaved: (id, name) => set({ saved: get().saved.map((s) => (s.id === id ? { ...s, name: name.trim() || s.name } : s)) }),
        deleteSaved: (id) => set({ saved: get().saved.filter((s) => s.id !== id) }),
        loadSaved: (id, what) => {
          const s = get().saved.find((x) => x.id === id);
          if (!s) return;
          const copy = structuredClone(s.build);
          get().update(s.build.characterId, (b) => (what === 'all' ? copy : { ...b, echoes: copy.echoes }));
        },
        openShared: (b) => set({ shared: b, activeId: b.characterId }),
        keepShared: (how, name) => {
          const { shared, builds } = get();
          if (!shared) return;
          if (how === 'replace') commit({ ...builds, [shared.characterId]: shared });
          else get().saveAs(name ?? 'Shared build', shared);
          set({ shared: null });
        },
        discardShared: () => set({ shared: null }),
        importAll: (d) => set({ builds: d.builds ?? {}, bank: d.bank ?? [], saved: d.saved ?? [], teams: withTeamEnemies(d.teams ?? [], d.builds ?? {}), mainTeam: d.mainTeam ?? null, rotations: d.rotations ?? [], past: [], future: [], shared: null }),
        teams: [],
        mainTeam: null,
        saveTeam: (team) => {
          const id = team.id ?? uid();
          const members = team.members.slice(0, 3);
          const builds = { ...get().builds };
          for (const m of members) builds[m] ??= defaultBuild(m);
          for (const m of members) {
            const others = members.filter((x) => x !== m);
            const prev = builds[m].team ?? [];
            builds[m] = { ...builds[m], team: [0, 1].map((i) => (others.at(i) !== undefined ? linkedMate(others.at(i)!, builds, prev.find((p) => p?.characterId === others.at(i))) : null)) };
          }
          commit(builds);
          const teams = get().teams.filter((t) => t.id !== id);
          const old = get().teams.find((t) => t.id === id);
          set({ teams: [...teams, { ...old, id, name: team.name.trim() || 'Team', members }], mainTeam: get().mainTeam ?? id });
          return id;
        },
        rotations: [],
        openTeam: null,
        teamPanel: null,
        showTeam: (id, panel) => set({ openTeam: id, teamPanel: panel ?? null, ...(id ? { activeId: null } : {}) }),
        saveRotation: (r) => set({ rotations: get().rotations.some((x) => x.id === r.id) ? get().rotations.map((x) => (x.id === r.id ? r : x)) : [...get().rotations, r] }),
        deleteRotation: (id) => set({ rotations: get().rotations.filter((r) => r.id !== id) }),
        deleteTeam: (id) => set({ rotations: get().rotations.filter((r) => r.teamId !== id), teams: get().teams.filter((t) => t.id !== id), mainTeam: get().mainTeam === id ? (get().teams.find((t) => t.id !== id)?.id ?? null) : get().mainTeam }),
        setMainTeam: (id) => set({ mainTeam: id }),
        updateTeam: (id, fn) => set({ teams: get().teams.map((t) => (t.id === id ? fn(t) : t)) }),
      };
    },
    {
      name: 'wuwa-optimizer:builds:v1',
      version: 1,
      // 0 → 1: the enemy moved from builds to teams
      migrate: (old, from) => {
        const s = old as Pick<State, 'builds' | 'teams'>;
        return (from < 1 ? { ...s, teams: withTeamEnemies(s.teams ?? [], s.builds ?? {}) } : s) as State;
      },
      partialize: (s) => ({ builds: s.builds, bank: s.bank, activeId: s.activeId, saved: s.saved, teams: s.teams, mainTeam: s.mainTeam, rotations: s.rotations }),
      // storage can be unavailable (private mode); persist then quietly does nothing
    },
  ),
);

/** Current build of a character, live (the shared copy while one is open), with linked teammates' builds attached. */
export const useBuild = (id: number) => {
  const raw = useBuilds((s) => (s.shared?.characterId === id ? s.shared : s.builds[id]));
  const builds = useBuilds((s) => s.builds);
  return useMemo(() => linkTeam(raw ?? defaultBuild(id), builds), [raw, builds, id]);
};

/** Characters the user has done something with: a live build or a saved one, in that order. */
export const useMyCharacters = () => {
  const builds = useBuilds((s) => s.builds);
  const saved = useBuilds((s) => s.saved);
  return [...new Set([...Object.keys(builds).map(Number), ...saved.map((x) => x.build.characterId)])];
};

/** Saved builds of one character. */
export const useSavedFor = (id: number) => {
  const saved = useBuilds((s) => s.saved);
  return saved.filter((s) => s.build.characterId === id);
};

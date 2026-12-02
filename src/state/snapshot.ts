import { useBuilds } from './buildStore';
import { useSettings } from './settings';

const APP = 'wuwa-optimizer';

/** Everything the user owns, as plain JSON: the export file and the cloud save. */
export function snapshot() {
  const { builds, bank, saved, teams, mainTeam, rotations } = useBuilds.getState();
  const { focus } = useSettings.getState();
  return { app: APP, version: 1, exportedAt: new Date().toISOString(), builds, bank, saved, teams, mainTeam, rotations, settings: { focus } };
}
export type Snapshot = ReturnType<typeof snapshot>;

/** Replace the user's data with a snapshot; false if it isn't one of ours. */
export function applySnapshot(d: unknown): boolean {
  const s = d as Partial<Snapshot> | null;
  if (s?.app !== APP || typeof s.builds !== 'object' || !s.builds) return false;
  useBuilds.getState().importAll({ builds: s.builds, bank: Array.isArray(s.bank) ? s.bank : [], saved: Array.isArray(s.saved) ? s.saved : [], teams: Array.isArray(s.teams) ? s.teams : [], mainTeam: typeof s.mainTeam === 'string' ? s.mainTeam : null, rotations: Array.isArray(s.rotations) ? s.rotations : [] });
  if (s.settings?.focus === 'avg' || s.settings?.focus === 'crit') useSettings.getState().setFocus(s.settings.focus);
  return true;
}

/** Same data, ignoring when the snapshot was taken. */
export const sameData = (a: Snapshot, b: Snapshot) => JSON.stringify({ ...a, exportedAt: 0 }) === JSON.stringify({ ...b, exportedAt: 0 });

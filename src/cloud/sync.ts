import { create } from 'zustand';
import type { CloudBackend, CloudUser } from './backend';
import { useBuilds } from '../state/buildStore';
import { useSettings } from '../state/settings';
import { snapshot, applySnapshot, type Snapshot } from '../state/snapshot';
import { conflictsOf, mergeSnapshots, stableJson, type Conflict, type Side } from '../state/merge';

export const useCloud = create<{ user: CloudUser | null; error: string | null }>(() => ({ user: null, error: null }));

/** Conflicts waiting for the user (the merge dialog shows them) and where their answers go. */
export const useMerge = create<{ conflicts: Conflict[]; done?: (picks: Record<string, Side>) => void }>(() => ({ conflicts: [] }));
export type Resolve = (conflicts: Conflict[]) => Promise<Record<string, Side>>;
const askDialog: Resolve = (conflicts) => new Promise((resolve) => useMerge.setState({
  conflicts,
  done: (picks) => { useMerge.setState({ conflicts: [], done: undefined }); resolve(picks); },
}));

const SAVE_DELAY = 2000;
const dataJson = (s: Snapshot) => stableJson({ ...s, exportedAt: 0 });

/**
 * Keeps the signed-in user's data in the cloud. On sign-in the account's data and this browser's are merged: what
 * only one side has is kept, and for each build / team / rotation that differs the user picks a side (`resolve`, the
 * merge dialog). The result is saved to both. After that, every change is saved a moment later. Signed out, nothing
 * leaves the browser.
 */
export function startSync(backend: CloudBackend, resolve: Resolve = askDialog) {
  let userId: string | null = null;
  let last = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fail = (e: unknown) => useCloud.setState({ error: e instanceof Error ? e.message : String(e) });

  const push = async () => {
    const s = snapshot();
    const json = dataJson(s);
    if (!userId || json === last) return;
    try { await backend.save(s); last = json; useCloud.setState({ error: null }); } catch (e) { fail(e); }
  };
  const later = () => { if (userId) { clearTimeout(timer); timer = setTimeout(push, SAVE_DELAY); } };

  const signedIn = async (user: CloudUser) => {
    try {
      const remote = (await backend.load()) as Snapshot | null;
      if (remote) {
        const conflicts = conflictsOf(snapshot(), remote);
        const picks = conflicts.length ? await resolve(conflicts) : {};
        if (userId !== user.id) return; // signed out (or switched) while deciding
        const merged = mergeSnapshots(snapshot(), remote, (k) => picks[k] ?? 'local');
        if (dataJson(merged) !== dataJson(snapshot())) applySnapshot(merged);
        // the cloud already holds exactly this: don't send it back
        if (dataJson(snapshot()) === dataJson(remote)) last = dataJson(snapshot());
      }
      if (userId === user.id) await push();
    } catch (e) { fail(e); }
  };

  const offUser = backend.onUser((user) => {
    useCloud.setState({ user });
    if (user?.id === userId) return; // token refresh etc.
    userId = user?.id ?? null;
    last = '';
    clearTimeout(timer);
    if (user) return signedIn(user);
  });
  const offBuilds = useBuilds.subscribe((s, p) => { if (s.builds !== p.builds || s.saved !== p.saved || s.teams !== p.teams || s.mainTeam !== p.mainTeam || s.rotations !== p.rotations) later(); });
  const offSettings = useSettings.subscribe(later);
  return () => { offUser(); offBuilds(); offSettings(); clearTimeout(timer); };
}

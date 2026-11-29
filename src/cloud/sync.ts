import { create } from 'zustand';
import type { CloudBackend, CloudUser } from './backend';
import { useBuilds } from '../state/buildStore';
import { useSettings } from '../state/settings';
import { snapshot, applySnapshot, sameData, type Snapshot } from '../state/snapshot';
import { ui } from '../strings/en';

export const useCloud = create<{ user: CloudUser | null; error: string | null }>(() => ({ user: null, error: null }));

const SAVE_DELAY = 2000;

/**
 * Keeps the signed-in user's data in the cloud. On sign-in: an empty account gets this browser's data; an account
 * with data replaces it here (asks first if this browser has builds that differ). After that, every change is saved
 * a moment later. Signed out, nothing leaves the browser.
 */
export function startSync(backend: CloudBackend, ask: (q: string) => boolean = (q) => confirm(q)) {
  let userId: string | null = null;
  let last = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fail = (e: unknown) => useCloud.setState({ error: e instanceof Error ? e.message : String(e) });

  const push = async () => {
    const s = snapshot();
    const json = JSON.stringify({ ...s, exportedAt: 0 });
    if (!userId || json === last) return;
    try { await backend.save(s); last = json; useCloud.setState({ error: null }); } catch (e) { fail(e); }
  };
  const later = () => { if (userId) { clearTimeout(timer); timer = setTimeout(push, SAVE_DELAY); } };

  const signedIn = async (user: CloudUser) => {
    try {
      const remote = (await backend.load()) as Snapshot | null;
      const local = snapshot();
      if (remote && !sameData(remote, local)) {
        const localEmpty = !Object.keys(local.builds).length;
        if (localEmpty || ask(ui.cloudReplaceLocal)) {
          applySnapshot(remote);
          last = JSON.stringify({ ...snapshot(), exportedAt: 0 });
        }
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

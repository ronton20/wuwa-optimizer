import { useCallback, useEffect, useRef, useState } from 'react';
import { cloud } from '../../cloud';
import { useCloud } from '../../cloud/sync';
import { snapshot, applySnapshot } from '../../state/snapshot';
import { ui } from '../../strings/en';
import { Popover } from '../components';
import { useDismiss } from '../hooks/useDismiss';

const exportAll = () => {
  const blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `wuwa-optimizer-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/** Replaces current data with an export file, after a confirm. */
const importFile = async (f: File) => {
  try {
    const d = JSON.parse(await f.text());
    if (d?.app !== 'wuwa-optimizer' || typeof d.builds !== 'object') throw new Error('not ours');
    if (!confirm(ui.importConfirm)) return;
    if (!applySnapshot(d)) throw new Error('not ours');
  } catch {
    alert(ui.importFailed);
  }
};

const UserIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" strokeLinecap="round" />
  </svg>
);

/** Google's own sign-in button (its popup shows this site's name); closes nothing itself: signing in updates the menu. */
function GoogleButton() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // a tick later, so React's dev double-run (mount, unmount, mount) sets Google up once
    const t = setTimeout(() => { if (el.current) cloud?.renderSignInButton?.(el.current, (msg) => useCloud.setState({ error: msg })); }, 0);
    return () => clearTimeout(t);
  }, []);
  // light colour scheme: in a dark page the browser paints a white box behind Google's (light) frame otherwise
  return <div ref={el} className="flex min-h-10 justify-center [color-scheme:light]" />;
}

/** Top-right account button: Google sign-in (when a cloud service is configured), export / import of all data. */
export function AccountMenu() {
  const { user, error } = useCloud();
  const [open, setOpen] = useState(false);
  // the menu stays in the page once it's first wanted, so Google's button isn't redrawn (and doesn't flicker) on every open
  const [armed, setArmed] = useState(false);
  const [badImg, setBadImg] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);

  useDismiss(open, useCallback(() => setOpen(false), []), box);

  const run = (f: () => Promise<void>) => { setOpen(false); f().catch((e) => useCloud.setState({ error: e instanceof Error ? e.message : String(e) })); };
  const item = 'block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10';
  const avatar = user?.avatar && !badImg ? user.avatar : null;

  return (
    <div ref={box} className="relative">
      <button onClick={() => { setArmed(true); setOpen((o) => !o); }} onPointerEnter={() => setArmed(true)} onFocus={() => setArmed(true)} aria-expanded={open} aria-label={ui.account} title={user ? ui.signedInAs(user.email ?? user.name ?? '') : ui.account}
        className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border text-muted transition hover:text-ink ${open ? 'border-gold' : 'border-white/15 hover:border-gold'} ${error ? 'ring-2 ring-red-400/60' : ''}`}>
        {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" onError={() => setBadImg(true)} className="h-full w-full object-cover" /> : <UserIcon />}
      </button>
      {armed && (
          <Popover open={open} keepMounted className="w-[min(92vw,16.25rem)] p-2">
            {cloud && (user ? (
              <>
                <p className="truncate px-3 pt-1 pb-2 text-xs text-muted">{user.email ?? user.name}</p>
                <button className={item} onClick={() => run(cloud!.signOut)}>{ui.signOut}</button>
              </>
            ) : cloud.renderSignInButton ? (
              <div className="px-1 py-1">
                <GoogleButton />
                <span className="mt-1.5 block px-2 text-xs text-muted">{ui.signInHint}</span>
              </div>
            ) : (
              <button className={item} onClick={() => run(cloud!.signIn)}>
                {ui.signIn}
                <span className="block text-xs text-muted">{ui.signInHint}</span>
              </button>
            ))}
            {cloud && <div className="my-1 h-px bg-white/10" />}
            <button className={item} onClick={() => { setOpen(false); exportAll(); }}>{ui.exportData}</button>
            <button className={item} onClick={() => file.current?.click()}>{ui.importData}</button>
            {error && <p className="px-3 py-2 text-xs text-red-400">{ui.cloudError(error)}</p>}
          </Popover>
      )}
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { setOpen(false); importFile(f); } e.target.value = ''; }} />
    </div>
  );
}

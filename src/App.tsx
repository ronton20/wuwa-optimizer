import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from './data/current';
import { OrnamentRule, StarField } from './ui/components';
import { CharacterSelect } from './ui/screens/home/CharacterSelect';
import { BuildScreen } from './ui/screens/build/BuildScreen';
import { RotationScreen } from './ui/screens/rotation/RotationScreen';
import { useBuilds } from './state/buildStore';
import { t, ui } from './strings/en';
import { decodeBuild } from './state/share';
import { AccountMenu } from './ui/account/AccountMenu';
import { MergeDialog } from './ui/account/MergeDialog';

/** #/c/1108 <-> selected character, so the back button and links work. */
function useHashRoute() {
  const activeId = useBuilds((s) => s.activeId);
  const select = useBuilds((s) => s.select);
  const openShared = useBuilds((s) => s.openShared);
  const openTeam = useBuilds((s) => s.openTeam);
  const showTeam = useBuilds((s) => s.showTeam);
  useEffect(() => {
    const read = () => {
      const share = location.hash.match(/^#\/s\/(.+)$/);
      if (share) {
        const b = decodeBuild(share[1], data);
        if (b) openShared(b);
        else { alert(ui.badLink); select(null); }
        return;
      }
      const team = location.hash.match(/^#\/t\/([\w-]+)/);
      if (team) { showTeam(team[1]); return; }
      showTeam(null);
      const m = location.hash.match(/^#\/c\/(\d+)/);
      const id = m ? Number(m[1]) : null;
      select(id && data.characters.some((c) => c.id === id) ? id : null);
    };
    if (location.hash) read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [select, openShared, showTeam]);
  useEffect(() => {
    const want = activeId ? `#/c/${activeId}` : openTeam ? `#/t/${openTeam}` : '';
    if (location.hash !== want) history.pushState(null, '', want || location.pathname);
  }, [activeId, openTeam]);
  return { activeId, openTeam };
}

/** Ctrl+Z / Ctrl+Y (and Ctrl+Shift+Z) for build edits. */
function useUndoKeys() {
  const undo = useBuilds((s) => s.undo);
  const redo = useBuilds((s) => s.redo);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);
}

export default function App() {
  const { activeId, openTeam } = useHashRoute();
  const wide = activeId || openTeam;
  useUndoKeys();

  return (
    <>
      <StarField />
      <MergeDialog />
      <div className={`mx-auto flex min-h-screen flex-col px-4 sm:px-6 ${activeId ? 'py-4 lg:h-dvh lg:min-h-0' : 'py-6'} ${wide ? 'max-w-[112.5rem]' : 'max-w-6xl py-10'}`}>
        {/* the character and rotation screens show it at the end of their own header */}
        {!wide && <div className="mb-3 flex justify-end"><AccountMenu /></div>}
        {!wide && (
          <header className="mb-10 text-center">
            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.3em' }}
              animate={{ opacity: 1, letterSpacing: '0.08em' }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="font-display text-4xl font-semibold text-gold-soft sm:text-5xl"
            >
              {t.appName}
            </motion.h1>
            <p className="mt-3 text-muted">{t.tagline}</p>
          </header>
        )}

        <main className={`flex-1 ${activeId ? 'lg:min-h-0' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div className={activeId ? 'lg:h-full' : undefined} key={activeId ?? (openTeam ? `t-${openTeam}` : 'select')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {activeId ? <BuildScreen characterId={activeId} /> : openTeam ? <RotationScreen teamId={openTeam} /> : <CharacterSelect />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className={`text-center text-xs text-muted ${activeId ? 'mb-20 mt-3 space-y-0.5 lg:mb-0' : 'mt-12 space-y-2'}`}>
          <OrnamentRule className={`mx-auto max-w-sm ${activeId ? 'mb-2' : 'mb-4'}`} />
          <p className="tabular">{t.dataVersion(data.meta.gameVersion, data.meta.builtAt)}</p>
          <p>{t.disclaimer}</p>
          <p className="space-x-3">
            <a className="hover:text-gold" href="https://discord.com/users/ronton20" target="_blank" rel="noreferrer">{t.discord}</a>
            <span className="opacity-40">·</span>
            <a className="hover:text-gold" href="https://buymeacoffee.com/ronton20" target="_blank" rel="noreferrer">{t.coffee}</a>
            <span className="opacity-40">·</span>
            <a className="hover:text-gold" href={`${import.meta.env.BASE_URL}privacy.html`}>{t.privacy}</a>
          </p>
        </footer>
      </div>
    </>
  );
}

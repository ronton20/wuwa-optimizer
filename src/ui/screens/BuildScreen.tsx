import { useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../data/current';
import { PLAYABLE } from '../../engine';
import { useBuild, useBuilds, useMyCharacters } from '../../state/buildStore';
import { useDamage } from '../useDamage';
import { ELEMENT_COLOR, img } from '../theme';
import { ElementGlyph } from '../components/ElementGlyph';
import { AccountMenu } from '../components/AccountMenu';
import { BuildsMenu, ShareButton, SharedBanner } from '../components/BuildsMenu';
import { IconSelect } from '../components/IconSelect';
import { Modal, PlusMinus } from '../components/kit';
import { ImportCard } from '../import/ImportCard';
import { OverviewTab } from '../tabs/OverviewTab';
import { WeaponTab } from '../tabs/WeaponTab';
import { SkillsTab } from '../tabs/SkillsTab';
import { SequencesTab } from '../tabs/SequencesTab';
import { EchoesTab } from '../tabs/EchoesTab';
import { ui } from '../../strings/en';

const TABS = ['overview', 'weapon', 'echoes', 'skills', 'sequences'] as const;
type Tab = (typeof TABS)[number];

export function BuildScreen({ characterId }: { characterId: number }) {
  const c = data.characters.find((x) => x.id === characterId)!;
  const build = useBuild(characterId);
  const result = useDamage(build);
  const { select, undo, redo, reset, past, future, shared } = useBuilds();
  const [adding, setAdding] = useState(false);
  // rail: characters you've built, plus the one open now
  const mine = useMyCharacters();
  const rail = [...new Set([...mine, characterId])].map((id) => data.characters.find((x) => x.id === id)!).filter(Boolean);
  const [tab, setTab] = useState<Tab>('overview');
  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);
  const accent = ELEMENT_COLOR[c.element];

  return (
    <div style={{ '--accent': accent } as CSSProperties} className="relative lg:flex lg:h-full lg:flex-col">
      {/* element ambience */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-[5] transition-colors duration-700"
        style={{ background: `radial-gradient(ellipse at 35% 10%, color-mix(in oklab, ${accent} 18%, transparent), transparent 60%)` }} />

      {/* header */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <button onClick={() => select(null)} className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-muted hover:border-gold hover:text-ink">← {ui.back}</button>
        <div className="flex items-center gap-2">
          <ElementGlyph element={c.element} size={18} />
          <h1 className="font-display text-2xl font-semibold tracking-wide">{c.name}</h1>
          <span className="text-gold">{'★'.repeat(c.rarity)}</span>
          <span className="ml-1 rounded-full border border-white/15 px-2 py-0.5 text-xs text-muted">S{build.sequence}</span>
        </div>
        <div className="ml-auto flex flex-wrap justify-end gap-2">
          <BuildsMenu characterId={characterId} />
          <ShareButton characterId={characterId} />
          <IconBtn label={ui.undo} disabled={!past.length} onClick={undo}>↶</IconBtn>
          <IconBtn label={ui.redo} disabled={!future.length} onClick={redo}>↷</IconBtn>
          <IconBtn label={ui.reset} onClick={() => reset(characterId)}>⟲</IconBtn>
          <AccountMenu />
        </div>
      </div>

      {shared?.characterId === characterId && <SharedBanner />}

      <div className="grid gap-4 pb-20 lg:min-h-0 lg:flex-1 lg:grid-cols-[4rem_minmax(0,1fr)] lg:pb-0">
        {/* character rail */}
        <nav aria-label="Resonators" className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {rail.map((x) => {
            const src = img(`char:${x.id}`);
            const active = x.id === c.id;
            return (
              <button key={x.id} onClick={() => select(x.id)} title={x.name} aria-current={active}
                className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 transition ${active ? 'border-[var(--accent)] shadow-[0_0_18px_var(--accent)]' : 'border-white/10 opacity-70 hover:opacity-100'}`}>
                {src ? <img src={src} alt={x.name} className="h-full w-full object-cover" /> : <span className="font-display text-lg" style={{ color: ELEMENT_COLOR[x.element] }}>{x.name[0]}</span>}
              </button>
            );
          })}
          <button onClick={() => setAdding(true)} title={ui.addResonator} aria-label={ui.addResonator}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-white/20 text-2xl text-muted transition hover:border-gold hover:text-gold"><PlusMinus /></button>
        </nav>

        {/* workbench */}
        <section className="glass relative overflow-hidden rounded-2xl lg:flex lg:min-h-0 lg:flex-col">
          <AnimatePresence mode="wait">
            {art && (
              <motion.img key={c.id} src={art} alt="" aria-hidden
                initial={{ opacity: 0, x: 40 }} animate={{ opacity: tab === 'overview' || tab === 'echoes' || tab === 'sequences' ? 0 : 0.18, x: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
                className="pointer-events-none absolute -right-6 top-0 hidden h-full max-h-[47.5rem] w-auto object-contain object-top lg:block [mask-image:linear-gradient(to_left,black_55%,transparent),linear-gradient(to_bottom,black_75%,transparent)] [mask-composite:intersect]" />
            )}
          </AnimatePresence>

          {art && (
            <div className="relative h-48 overflow-hidden lg:hidden" aria-hidden>
              <img src={art} alt="" className="h-full w-full object-cover object-[50%_15%] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
            </div>
          )}

          <div role="tablist" aria-label="Build sections" className="relative z-10 hidden shrink-0 gap-1 overflow-x-auto overflow-y-hidden border-b border-white/10 px-3 pt-1 scroll-thin lg:flex">
            {TABS.map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                className={`relative whitespace-nowrap px-4 py-2.5 font-display text-sm tracking-wider transition-colors ${tab === k ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                {ui.tabs[k]}
                {tab === k && <motion.span layoutId="tab-underline" className="absolute inset-x-3 bottom-0 h-0.5 bg-[var(--accent)]" />}
              </button>
            ))}
          </div>

          {/* below xl a tab is one column: it scrolls inside the workbench, never the page */}
          <div className="relative z-10 p-4 sm:p-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto xl:overflow-hidden scroll-thin">
            <AnimatePresence mode="wait">
              <motion.div className="xl:h-full" key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                {tab === 'overview' && <OverviewTab characterId={characterId} stats={result.stats} />}
                {tab === 'weapon' && <WeaponTab characterId={characterId} />}
                {tab === 'skills' && <SkillsTab characterId={characterId} />}
                {tab === 'sequences' && <SequencesTab characterId={characterId} />}
                {tab === 'echoes' && <EchoesTab characterId={characterId} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title={ui.addPopupTitle}>
        <div className="space-y-5">
          <div>
            <div className="mb-2 text-xs uppercase tracking-[0.18em] text-muted">{ui.fromCard}</div>
            <ImportCard />
          </div>
          <div>
            <div className="mb-2 text-xs uppercase tracking-[0.18em] text-muted">{ui.manual}</div>
            <p className="mb-2 text-sm text-muted">{ui.manualHint}</p>
            <IconSelect ariaLabel={ui.manual} className="w-full" iconShape="round" searchable placeholder={ui.searchResonators} value=""
              options={[...PLAYABLE].sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name)).map((x) => ({ value: String(x.id), label: x.name, icon: img(`char:${x.id}`), hint: x.element }))}
              onChange={(v) => { if (v) { setAdding(false); select(Number(v)); } }} />
          </div>
        </div>
      </Modal>

      {/* phones: bottom tab bar */}
      <nav role="tablist" aria-label="Build sections (mobile)"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[calc(56px+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] gap-1 overflow-x-auto overflow-y-hidden border-t border-white/10 bg-night-900/95 px-2 backdrop-blur-md scroll-thin lg:hidden">
        {TABS.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className={`relative shrink-0 whitespace-nowrap px-3 font-display text-[0.8125rem] tracking-wide ${tab === k ? 'text-ink' : 'text-muted'}`}>
            {ui.tabs[k]}
            {tab === k && <motion.span layoutId="tab-underline-m" className="absolute inset-x-2 top-0 h-0.5 bg-[var(--accent)]" />}
          </button>
        ))}
      </nav>
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled }: { children: string; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button title={label} aria-label={label} onClick={onClick} disabled={disabled}
      className="h-9 w-9 rounded-full border border-white/15 text-lg leading-none hover:border-gold disabled:opacity-30">{children}</button>
  );
}

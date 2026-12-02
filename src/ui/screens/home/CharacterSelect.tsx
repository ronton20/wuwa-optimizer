import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import data from '../../../data/current';
import type { Element, WeaponType } from '../../../data/types';
import { PLAYABLE } from '../../../engine';
import { useBuilds, useMyCharacters } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { ELEMENT_COLOR } from '../../lib/theme';
import { CharacterAvatar, Chip, ElementGlyph, Input, SectionTitle } from '../../components';
import { ImportCard } from '../../import/ImportCard';
import { CharacterCard } from './CharacterCard';
import { TeamsSection } from './TeamsSection';

const ELEMENTS: Element[] = ['Glacio', 'Fusion', 'Electro', 'Aero', 'Spectro', 'Havoc'];
const WEAPONS: WeaponType[] = ['Broadblade', 'Sword', 'Pistols', 'Gauntlets', 'Rectifier'];

/** The home page: card import, teams, your Resonators, then every Resonator. */
export function CharacterSelect() {
  const select = useBuilds((s) => s.select);
  const mine = useMyCharacters();
  const myChars = mine.map((id) => data.characters.find((c) => c.id === id)!).filter(Boolean);
  const [q, setQ] = useState('');
  const [el, setEl] = useState<Element | null>(null);
  const [wt, setWt] = useState<WeaponType | null>(null);
  const list = useMemo(
    () => PLAYABLE
      .filter((c) => (!el || c.element === el) && (!wt || c.weaponType === wt) && c.name.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name)),
    [q, el, wt],
  );

  return (
    <div className="space-y-10">
      <ImportCard />

      <TeamsSection />

      {myChars.length > 0 && (
        <section>
          <SectionTitle page>{ui.myResonators}</SectionTitle>
          <div className="-m-1 grid max-h-[36rem] gap-5 overflow-y-auto p-1 scroll-thin sm:grid-cols-2 lg:grid-cols-4">
            {myChars.map((c, i) => (
              <button key={c.id} onClick={() => select(c.id)} className="rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-gold">
                <CharacterCard c={c} index={i} />
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle page>{ui.allResonators}</SectionTitle>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <Input round value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.searchResonators} aria-label={ui.searchResonators}
            className="h-8 min-w-48 flex-1 !px-4 sm:max-w-64" />
          <Chip selected={!el} onClick={() => setEl(null)} className="h-8 px-3">{ui.allFilter}</Chip>
          {ELEMENTS.map((e) => (
            <Chip key={e} selected={el === e} onClick={() => setEl(el === e ? null : e)} title={e} className="h-8 px-3">
              <ElementGlyph element={e} size={14} /><span className="hidden sm:inline">{e}</span>
            </Chip>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
          {WEAPONS.map((w) => (
            <Chip key={w} selected={wt === w} onClick={() => setWt(wt === w ? null : w)} className="h-8 px-3">{w}</Chip>
          ))}
        </div>
        {list.length === 0 ? <p className="text-sm text-muted">{ui.noMatches}</p> : (
          <ul className="-m-1 grid max-h-[30rem] grid-cols-3 gap-3 overflow-y-auto p-1 scroll-thin sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
            {list.map((c, i) => (
              <motion.li key={c.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 24) * 0.012 }}>
                <button onClick={() => select(c.id)} title={c.name}
                  className="group flex w-full flex-col items-center gap-1.5 rounded-xl p-2 transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-gold">
                  <span className="relative transition group-hover:scale-105">
                    <CharacterAvatar id={c.id} className="h-16 w-16 border-2 text-2xl sm:h-20 sm:w-20"
                      style={{ borderColor: c.rarity === 5 ? 'var(--color-gold)' : 'var(--color-electro)', background: `radial-gradient(circle at 50% 30%, color-mix(in oklab, ${ELEMENT_COLOR[c.element]} 35%, transparent), transparent 75%)` }} />
                    <span className="absolute bottom-0.5 right-0.5 rounded-full bg-night-900/80 p-0.5"><ElementGlyph element={c.element} size={12} /></span>
                  </span>
                  <span className="w-full truncate text-center text-xs">{c.name}</span>
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

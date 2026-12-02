import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import data from '../../data/current';
import type { Weapon } from '../../data/types';
import { useBuild, useBuilds } from '../../state/buildStore';
import { Pips, RichText, SectionTitle } from '../components/kit';
import { WeaponArt } from '../components/WeaponArt';
import { STAT_LABEL, ui } from '../../strings/en';
import { signatureOf } from '../../engine/resonators';

const substatText = (w: Weapon) => `${STAT_LABEL[w.substat.stat]} ${w.substat.value}${['atk', 'hp', 'def'].includes(w.substat.stat) ? '' : '%'}`;

export function WeaponTab({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const update = useBuilds((s) => s.update);
  const c = data.characters.find((x) => x.id === characterId)!;
  const [query, setQuery] = useState('');
  const current = data.weapons.find((w) => w.id === build.weapon.id)!;
  const sig = signatureOf(c.name, data);
  const list = useMemo(
    () => data.weapons
      .filter((w) => w.type === c.weaponType && w.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => Number(b.id === sig?.id) - Number(a.id === sig?.id)),
    [c.weaponType, query, sig],
  );
  const setWeapon = (id: number) => update(characterId, (b) => ({ ...b, weapon: { id, rank: b.weapon.id === id ? b.weapon.rank : 1 } }));
  const setRank = (rank: number) => update(characterId, (b) => ({ ...b, weapon: { ...b.weapon, rank } }));

  return (
    <div className="grid gap-6 xl:h-full xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="space-y-4 xl:min-h-0 xl:overflow-y-auto xl:pr-2 scroll-thin [scrollbar-gutter:stable]">
        <div className="relative overflow-hidden rounded-xl bg-black/30 p-4">
          <WeaponArt id={current.id} className="mx-auto h-40" />
          <div className="mt-2 font-display text-xl">{current.name} <span className="text-gold">{'★'.repeat(current.rarity)}</span></div>
          <div className="text-sm text-muted">ATK {Math.floor(current.baseAtk)} · {substatText(current)}</div>
        </div>
        <div>
          <SectionTitle>{ui.rank}</SectionTitle>
          <Pips count={5} value={build.weapon.rank} onChange={setRank} label={ui.rank} />
        </div>
        <div>
          <SectionTitle>{current.passive.name || ui.passive}</SectionTitle>
          <RichText text={current.passive.descriptions[build.weapon.rank - 1]} className="text-sm text-ink/85" />
        </div>
      </div>

      <div className="flex flex-col xl:min-h-0">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={ui.searchWeapons(c.weaponType)}
          className="mb-3 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-[var(--accent)]" />
        <ul className="grid max-h-[40rem] grid-cols-2 xl:max-h-none xl:min-h-0 xl:flex-1 gap-2 overflow-y-auto pr-1 scroll-thin sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {list.map((w) => (
            <motion.li key={w.id} layout>
              <button onClick={() => setWeapon(w.id)} aria-pressed={w.id === current.id}
                className={`relative block aspect-square w-full overflow-hidden rounded-lg border text-left transition ${w.id === current.id ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]' : 'border-white/10 bg-black/20 hover:border-white/30'}`}>
                <span className="absolute inset-x-0 top-1 bottom-7 flex justify-center"><WeaponArt id={w.id} className="h-full" /></span>
                {w.id === sig?.id && <span className="absolute left-1.5 top-1.5 rounded bg-gold/90 px-1.5 text-[0.625rem] font-semibold uppercase tracking-wider text-night-900">{ui.signature}</span>}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-2 pb-1.5 pt-8">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="truncate text-sm">{w.name}</span>
                    <span className={`shrink-0 text-[0.625rem] ${w.rarity === 5 ? 'text-gold' : 'text-electro'}`}>{'★'.repeat(w.rarity)}</span>
                  </div>
                  <div className="truncate text-xs text-muted">ATK {Math.floor(w.baseAtk)} · {substatText(w)}</div>
                </div>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

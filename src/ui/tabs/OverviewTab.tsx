import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../data/current';
import type { StatKey } from '../../data/types';
import { echoScores, type Stats } from '../../engine';
import { EchoScoreBadge, GRADE_COLOR } from '../components/EchoScoreBadge';
import { useBuild } from '../../state/buildStore';
import { AnimatedNumber, SectionTitle, pct } from '../components/kit';
import { echoImg, img } from '../theme';
import { WeaponArt } from '../components/WeaponArt';
import { rollColor, rollTitle } from '../rollQuality';
import { STAT_LABEL, ui } from '../../strings/en';

const ELEMENT_LINES: StatKey[] = ['dmgGlacio', 'dmgFusion', 'dmgElectro', 'dmgAero', 'dmgSpectro', 'dmgHavoc', 'dmgPhysical'];
/** WuwaFlex-like order; the ones in ALWAYS show even at 0 */
const statLines = (element: string): { order: StatKey[]; always: Set<StatKey> } => {
  const own = `dmg${element}` as StatKey;
  return {
    order: ['critRate', 'critDmg', 'energyRegen', 'healing', own, ...ELEMENT_LINES.filter((k) => k !== own), 'dmgAll', 'dmgBasic', 'dmgHeavy', 'dmgSkill', 'dmgLib', 'dmgIntro', 'dmgEcho'],
    always: new Set<StatKey>(['critRate', 'critDmg', 'energyRegen', 'healing', own, 'dmgBasic', 'dmgHeavy', 'dmgSkill', 'dmgLib']),
  };
};
const FLAT = new Set<StatKey>(['atk', 'hp', 'def']);
const fmt = (s: StatKey, v: number) => (FLAT.has(s) ? `${Math.round(v)}` : `${+v.toFixed(1)}%`);

/** Stats that feed the same final number share a family: ATK% and flat ATK both make up ATK. */
type Family = StatKey;
const familyOf = (s: StatKey): Family => (s === 'atkPct' ? 'atk' : s === 'hpPct' ? 'hp' : s === 'defPct' ? 'def' : s);

/** Character sheet: stats like the in-game screen, weapon, and every echo with all its stats (like WuwaFlex).
 *  Hovering any stat lights up every place it comes from and shows the final value. */
export function OverviewTab({ characterId, stats }: { characterId: number; stats: Stats }) {
  const build = useBuild(characterId);
  const c = data.characters.find((x) => x.id === characterId)!;
  const w = data.weapons.find((x) => x.id === build.weapon.id);
  // hover follows the mouse exactly; clicking a stat keeps it (so its sources box can be scrolled)
  const [hover, setHover] = useState<Family | null>(null);
  const [pinned, setPinned] = useState<Family | null>(null);
  const active = hover ?? pinned;
  const { order, always } = statLines(c.element);
  const lines = order.filter((k) => always.has(k) || stats.sheet[k] > 0);
  const scores = useMemo(() => echoScores(build, data), [build]);
  const scored = scores.filter((x): x is NonNullable<typeof x> => !!x);
  const avg = scored.length ? scored.reduce((a, x) => a + x.score, 0) / scored.length : 0;
  const weakest = scored.length > 1 ? scores.indexOf(scored.reduce((a, x) => (x.score < a.score ? x : a))) : -1;

  /** props that make any element a hover/tap target for a stat */
  const target = (s: StatKey) => {
    const f = familyOf(s);
    return {
      onMouseEnter: () => setHover(f),
      onMouseLeave: () => setHover(null),
      onClick: () => setPinned((p) => (p === f ? null : f)),
      'data-on': active === f ? '' : undefined,
      className: `cursor-default transition-colors ${active === f ? 'bg-[color-mix(in_oklab,var(--accent)_28%,transparent)] text-ink' : active ? 'opacity-55' : ''}`,
    };
  };

  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);

  return (
    // wide screens: weapon and stats | the character with the hovered stat's sources | the five echoes; long columns scroll
    <div className="grid gap-6 xl:h-full xl:grid-cols-[360px_minmax(0,1fr)_340px]">
        <div className="space-y-5 xl:min-h-0 xl:overflow-y-auto xl:pr-2 scroll-thin [scrollbar-gutter:stable]">
          <div>
            <SectionTitle>{ui.tabs.weapon}</SectionTitle>
            {w && (
              <div className="flex items-center gap-3 rounded-xl bg-black/25 p-3">
                <WeaponArt id={w.id} className="h-14 shrink-0" />
                <div className="min-w-0">
                  <div className="font-display">{w.name} <span className="text-gold">R{build.weapon.rank}</span></div>
                  <div className="text-xs text-muted">
                    ATK {Math.floor(w.baseAtk)} · <span {...target(w.substat.stat)} className={`rounded px-1 ${target(w.substat.stat).className}`}>{STAT_LABEL[w.substat.stat]} {fmt(w.substat.stat, w.substat.value)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <SectionTitle>{ui.baseStats}</SectionTitle>
            <ul className="space-y-1">
              {(['hp', 'atk', 'def'] as const).map((k) => {
                const t = target(k);
                return (
                  <li key={k} {...t} className={`flex items-baseline justify-between rounded-lg bg-black/25 px-3 py-2 ${t.className}`}>
                    <span className="text-muted">{STAT_LABEL[k]}</span>
                    <span className="font-display text-lg">
                      <AnimatedNumber value={stats.base[k]} />
                      <span className="ml-1.5 text-aero">+<AnimatedNumber value={stats.bonus[k]} /></span>
                    </span>
                  </li>
                );
              })}
              {lines.map((k) => {
                const t = target(k);
                return (
                  <li key={k} {...t} className={`flex items-baseline justify-between rounded-lg px-3 py-1.5 ${t.className}`}>
                    <span className="text-muted">{STAT_LABEL[k]}</span>
                    <AnimatedNumber value={stats.sheet[k]} format={pct} className="font-display" />
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="text-xs text-muted">{c.name} · Lv 90 · {ui.overviewHint}</p>
        </div>

        <div className="relative xl:min-h-0">
          {art && <img src={art} alt="" aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full object-contain object-top opacity-60 xl:block [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />}
          {/* only while a stat is hovered or pinned */}
          <div className="relative xl:max-h-full xl:overflow-y-auto scroll-thin">
            <AnimatePresence>
              {active && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
                  <SourcesBox family={active} stats={stats} pinned={!!pinned && !hover} onClear={() => setPinned(null)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-col xl:min-h-0">
          <SectionTitle right={scored.length > 0 && <span className="text-xs text-muted" title={ui.echoScoreHint}>{ui.avgScore} <span className="font-display text-sm" style={{ color: GRADE_COLOR[avg >= 80 ? 'SS' : avg >= 65 ? 'S' : avg >= 50 ? 'A' : avg >= 35 ? 'B' : avg >= 20 ? 'C' : 'D'] }}>{avg.toFixed(1)}</span></span>}>
            {ui.echoes}
          </SectionTitle>
          <ul className="grid gap-2 md:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-1 xl:overflow-y-auto xl:pr-1 scroll-thin [scrollbar-gutter:stable]">
            {Array.from({ length: 5 }, (_, i) => build.echoes[i] ?? null).map((p, i) => {
              if (!p) return <li key={i} className="flex min-h-28 items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-muted">{ui.emptySlot}</li>;
              const e = data.echoes.find((x) => x.id === p.echoId);
              const fixed = e && data.echoStats.fixed[String(e.cost) as '1' | '3' | '4'];
              const set = data.sonatas.find((s) => s.id === p.setId);
              return (
                <li key={i} className={`grid grid-cols-[76px_minmax(0,1fr)] gap-x-2 rounded-xl border bg-black/35 p-1.5 ${i === 0 ? 'border-gold/50' : 'border-white/10'}`}>
                  {/* echo and its name on top; its set and score at the bottom left */}
                  <div className="flex min-w-0 flex-col items-center gap-0.5">
                    <div className="relative">
                      {echoImg(p.echoId) ? <img src={echoImg(p.echoId)} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-white/5" />}
                      <span className="absolute -bottom-1 -right-1.5 rounded border border-gold/40 bg-night-900 px-1 text-[10px] font-semibold leading-tight text-gold">{e?.cost}</span>
                    </div>
                    <span className="line-clamp-2 w-full text-center text-[10px] leading-tight text-muted" title={e?.name}>{e?.name}</span>
                    <div className="mt-auto flex w-full items-center justify-between gap-1">
                      {set && img(`sonata:${set.id}`) ? <img src={img(`sonata:${set.id}`)} alt={set.name} title={set.name} className="h-4 w-4 shrink-0" /> : <span />}
                      {scores[i] && (
                        <span title={i === weakest ? ui.weakestHint : undefined} className={`flex items-center rounded ${i === weakest ? 'ring-1 ring-[#ff6b8b]/70' : ''}`}>
                          {i === weakest && <span className="px-0.5 text-[9px] text-[#ff9db1]" aria-label={ui.workOnThis}>▼</span>}
                          <EchoScoreBadge s={scores[i]!} />
                        </span>
                      )}
                    </div>
                  </div>
                  {/* main stat, then the rest */}
                  <div className="min-w-0 text-xs leading-[1.1rem]">
                    <div {...target(p.main.stat)} className={`flex items-baseline justify-between gap-2 rounded px-1.5 ${target(p.main.stat).className}`}>
                      <span className="truncate text-gold-soft/85">{STAT_LABEL[p.main.stat]}</span>
                      <span className="font-display text-sm text-gold-soft">{fmt(p.main.stat, p.main.value)}</span>
                    </div>
                    <ul>
                      {fixed && (
                        <li {...target(fixed.stat)} className={`flex justify-between rounded px-1.5 ${target(fixed.stat).className}`}>
                          <span className="text-ink/90">{STAT_LABEL[fixed.stat]}</span><span className="tabular">{fmt(fixed.stat, fixed.value)}</span>
                        </li>
                      )}
                      {p.subs.map((s) => (
                        <li key={s.stat} {...target(s.stat)} className={`flex justify-between gap-2 rounded px-1.5 ${target(s.stat).className}`}>
                          <span className="truncate text-ink/75">{STAT_LABEL[s.stat]}</span>
                          <span className="tabular font-semibold" style={{ color: rollColor(s.stat, s.value) }} title={rollTitle(s.stat, s.value)}>{fmt(s.stat, s.value)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
    </div>
  );
}

/** Final value of the hovered stat and every source that adds to it. */
function SourcesBox({ family, stats, pinned, onClear }: { family: Family | null; stats: Stats; pinned: boolean; onClear: () => void }) {
  const isFlat = family === 'atk' || family === 'hp' || family === 'def';
  const keys: StatKey[] = !family ? [] : isFlat ? [family, `${family}Pct` as StatKey] : [family];
  const rows = stats.contributions.filter((x) => keys.includes(x.stat));
  return (
    <div className="max-h-80 overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-night-900/75 p-3 backdrop-blur-md scroll-thin">
      <AnimatePresence mode="wait">
        {family && (
          <motion.div key={family} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span className="font-display text-sm">{STAT_LABEL[family]}</span>
              <span className="font-display text-2xl text-gold-soft tabular">
                {isFlat ? Math.floor(stats.total[family as 'atk']).toLocaleString() : pct(stats.sheet[family])}
              </span>
            </div>
            <ul className="space-y-0.5 text-xs">
              {isFlat && (
                <li className="flex justify-between gap-2"><span className="text-muted">{ui.baseValue}</span><span className="tabular">{Math.floor(stats.base[family as 'atk']).toLocaleString()}</span></li>
              )}
              {rows.map((x, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="truncate text-muted">{x.source}</span>
                  <span className="tabular">+{fmt(x.stat, x.value)}{isFlat && x.stat !== family ? ` ${family.toUpperCase()}` : ''}</span>
                </li>
              ))}
            </ul>
            {pinned && <button onClick={onClear} className="mt-2 text-[11px] text-muted hover:text-ink">{ui.unpinStat}</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

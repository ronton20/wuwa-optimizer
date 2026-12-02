import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import data from '../../data/current';
import type { StatKey } from '../../data/types';
import { echoScores, statWeights, type StatWeight, type Stats } from '../../engine';
import { EchoScoreBadge, GRADE_COLOR } from '../components/EchoScoreBadge';
import { useBuild } from '../../state/buildStore';
import { pct } from '../components/kit';
import { COLUMNS, nodeAt, nodeIconKey, skillAt } from '../skillTree';
import { echoImg, img, statImg } from '../theme';
import { WeaponArt } from '../components/WeaponArt';
import { rollColor, rollTitle } from '../rollQuality';
import { SKILL_SHORT, STAT_LABEL, shortStat, ui } from '../../strings/en';

const ELEMENT_LINES: StatKey[] = ['dmgGlacio', 'dmgFusion', 'dmgElectro', 'dmgAero', 'dmgSpectro', 'dmgHavoc', 'dmgPhysical'];
/** the stat panel's right column (WuwaFlex order); the ones in ALWAYS show even at 0 */
const BONUS_LINES = (own: StatKey): StatKey[] => ['dmgSkill', 'dmgBasic', 'dmgHeavy', 'dmgLib', own, 'healing', ...ELEMENT_LINES.filter((k) => k !== own), 'dmgAll', 'dmgIntro', 'dmgEcho'];
const ALWAYS = (own: StatKey) => new Set<StatKey>(['dmgSkill', 'dmgBasic', 'dmgHeavy', 'dmgLib', own, 'healing']);
const gradeOf = (v: number) => (v >= 80 ? 'SS' : v >= 65 ? 'S' : v >= 50 ? 'A' : v >= 35 ? 'B' : v >= 20 ? 'C' : 'D');
/** substat rows: stats that matter to this build get a soft gold fade from the right, like the game */
const WEIGHT_ROW: Record<StatWeight, string> = {
  key: 'bg-gradient-to-l from-gold/15 via-gold/[0.04] to-transparent',
  minor: '',
  none: '',
};
const FLAT = new Set<StatKey>(['atk', 'hp', 'def']);
const fmt = (s: StatKey, v: number) => (FLAT.has(s) ? `${Math.round(v)}` : `${+v.toFixed(1)}%`);

/** Stats that feed the same final number share a family: ATK% and flat ATK both make up ATK. */
type Family = StatKey;
const familyOf = (s: StatKey): Family => (s === 'atkPct' ? 'atk' : s === 'hpPct' ? 'hp' : s === 'defPct' ? 'def' : s);

/** Character sheet laid out like WuwaFlex: the art with the weapon and echo score under it; stats, sequences and the
 *  skill tree; the five echoes side by side. Hovering a stat lights up every place it comes from, and its sources show
 *  on the art. */
export function OverviewTab({ characterId, stats }: { characterId: number; stats: Stats }) {
  const build = useBuild(characterId);
  const c = data.characters.find((x) => x.id === characterId)!;
  const w = data.weapons.find((x) => x.id === build.weapon.id);
  // hover follows the mouse exactly; clicking a stat keeps it (so its sources box can be scrolled)
  const [hover, setHover] = useState<Family | null>(null);
  const [pinned, setPinned] = useState<Family | null>(null);
  const active = hover ?? pinned;
  const own = `dmg${c.element}` as StatKey;
  const right = BONUS_LINES(own).filter((k) => ALWAYS(own).has(k) || stats.sheet[k] > 0);
  const scores = useMemo(() => echoScores(build, data), [build]);
  const scored = scores.filter((x): x is NonNullable<typeof x> => !!x);
  const avg = scored.length ? scored.reduce((a, x) => a + x.score, 0) / scored.length : 0;
  const weakest = scored.length > 1 ? scores.indexOf(scored.reduce((a, x) => (x.score < a.score ? x : a))) : -1;
  const sets = [...build.echoes.reduce((m, p) => (p ? m.set(p.setId, (m.get(p.setId) ?? 0) + 1) : m), new Map<number, number>())]
    .filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
  const off = new Set(build.nodesOff ?? []);
  const weights = useMemo(() => statWeights(build, data), [build]);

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

  /** one stat line: name ---- value; zero values fade */
  const line = (k: StatKey, value: number, text: string) => {
    const t = target(k);
    return (
      <li key={k} {...t} className={`flex items-center gap-3 rounded-md px-2 py-1 text-base ${value ? '' : 'text-ink/40'} ${t.className}`}>
        <StatIcon k={k} className="h-6 w-6" />
        <span className="truncate">{shortStat(k)}</span>
        <span aria-hidden className="h-px min-w-4 flex-1 bg-white/10" />
        <span className={`font-display text-lg tabular ${value ? 'text-gold-soft' : ''}`}>{text}</span>
      </li>
    );
  };

  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);

  return (
    // xl: never taller than 64rem (the 1080p / 1440p shape); a taller window centres it instead of stretching it
    <div className="xl:flex xl:h-full xl:flex-col xl:justify-center">
    <div className="grid gap-5 xl:h-full xl:max-h-[64rem] xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      {/* art (with the hovered stat's sources on it), weapon, echo score */}
      <div className="flex flex-col gap-3 xl:min-h-0">
        <div className="relative hidden min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black/30 lg:block lg:min-h-[28rem] xl:min-h-0">
          {art && <img src={art} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top" />}
          <AnimatePresence>
            {active && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.15 }}
                className="absolute inset-x-3 bottom-3 max-h-[75%] overflow-y-auto overscroll-contain scroll-thin">
                <SourcesBox family={active} stats={stats} pinned={!!pinned && !hover} onClear={() => setPinned(null)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {w && (
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-4">
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-lg">{w.name}</div>
              <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                {ui.level} 90 <span className="rounded border border-gold/40 px-1.5 text-xs text-gold">{ui.rank} {build.weapon.rank}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 text-sm">
                <span>{STAT_LABEL.atk} <span className="font-display text-gold-soft">{Math.floor(w.baseAtk)}</span></span>
                <span {...target(w.substat.stat)} className={`rounded px-1 ${target(w.substat.stat).className}`}>
                  {shortStat(w.substat.stat)} <span className="font-display text-gold-soft">{fmt(w.substat.stat, w.substat.value)}</span>
                </span>
              </div>
            </div>
            <WeaponArt id={w.id} className="h-20 shrink-0" />
          </div>
        )}

        {scored.length > 0 && (
          <div className="flex shrink-0 items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3" title={ui.echoScoreHint}>
            <span className="text-xs uppercase tracking-[0.2em] text-muted">{ui.echoScore}</span>
            <span className="flex items-baseline gap-3">
              <span className="font-display text-2xl tabular">{avg.toFixed(1)}</span>
              <span className="font-display text-2xl" style={{ color: GRADE_COLOR[gradeOf(avg)] }}>{gradeOf(avg)}</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4 xl:min-h-0">
        {/* sequences | stats in two columns | skill tree */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] xl:min-h-0 xl:flex-[4]">
          <div className="flex gap-3 rounded-2xl border border-white/10 bg-black/30 p-3 sm:p-4">
            <ul className="hidden shrink-0 flex-col justify-around border-r border-white/10 pr-3 sm:flex" aria-label={ui.tabs.sequences}>
              {c.sequences.map((s, i) => {
                const icon = img(`seq:${c.id}-${i + 1}`);
                const lit = i < build.sequence;
                return (
                  <li key={i} title={`S${i + 1} ${s.name}`}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border ${lit ? 'border-gold/60 bg-black/40' : 'border-white/10 opacity-35'}`}>
                    {icon ? <img src={icon} alt="" className="h-8 w-8" /> : <span className="text-[0.625rem]">{i + 1}</span>}
                  </li>
                );
              })}
            </ul>
            <div className="grid min-w-0 flex-1 gap-x-6 sm:grid-cols-2">
              <ul className="flex flex-col justify-around gap-1">
                {(['hp', 'atk', 'def'] as const).map((k) => line(k, stats.total[k], Math.floor(stats.total[k]).toLocaleString()))}
                {(['energyRegen', 'critRate', 'critDmg'] as const).map((k) => line(k, stats.sheet[k], pct(stats.sheet[k])))}
              </ul>
              <ul className="flex flex-col justify-around gap-1">
                {right.map((k) => line(k, stats.sheet[k], pct(stats.sheet[k])))}
              </ul>
            </div>
          </div>

          <div className="hidden items-end justify-center gap-4 px-2 pb-1 lg:flex hires:w-[26.5rem] hires:[container-type:size]" aria-label={ui.tabs.skills}>
            {COLUMNS.map((col) => {
              const skill = skillAt(c, col.skill);
              const above = col.above === 'inherents' ? [skillAt(c, 5), skillAt(c, 4)] : [nodeAt(c, col.above[1]), nodeAt(c, col.above[0])];
              return (
                <div key={col.kind} className={`flex w-[4.5rem] flex-col items-center ${col.kind === 'Forte' ? 'mb-10 hires:mb-[15cqh]' : col.kind === 'Skill' || col.kind === 'Liberation' ? 'mb-5 hires:mb-[7.5cqh]' : ''}`}>
                  <div className="relative flex flex-col items-center gap-5 hires:gap-[10cqh]">
                    <span aria-hidden className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-white/20" />
                    {above.map((x, i) => {
                      if (!x) return null;
                      const isNode = 'stats' in x;
                      const icon = isNode ? img(nodeIconKey(x)) : img(`skill:${x.id}`);
                      const on = !off.has(isNode ? x.index : x.treeIndex!);
                      return (
                        <span key={i} title={isNode ? x.stats.map((s) => `${STAT_LABEL[s.stat]} +${s.value}`).join(', ') : x.name}
                          className={`z-10 flex h-11 w-11 items-center justify-center rounded-full border ${isNode ? '' : 'rotate-45 rounded-md'} ${on ? 'border-white/50 bg-white/90' : 'border-white/15 bg-night-900 opacity-50'}`}>
                          {icon && <img src={icon} alt="" className={`h-7 w-7 ${isNode ? '' : '-rotate-45'} ${on ? 'invert' : ''}`} />}
                        </span>
                      );
                    })}
                    {skill && img(`skill:${skill.id}`) && <img src={img(`skill:${skill.id}`)} alt="" title={skill.name} className="z-10 h-12 w-12" />}
                  </div>
                  <div className="mt-1.5 font-display text-sm tabular">{ui.level} {build.skillLevels[col.kind] ?? 10}</div>
                  <div className="text-xs text-muted">{SKILL_SHORT[col.kind]}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* sets, then the five echoes */}
        {sets.length > 0 && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2">
            {sets.map(([id, n]) => {
              const s = data.sonatas.find((x) => x.id === id);
              return (
                <span key={id} className="flex items-center gap-1.5 rounded-lg border border-gold/40 bg-black/30 px-2 py-1 text-xs">
                  {img(`sonata:${id}`) && <img src={img(`sonata:${id}`)} alt="" className="h-4 w-4" />}{s?.name} ({n})
                </span>
              );
            })}
          </div>
        )}
        <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:min-h-0 xl:flex-[5] xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => build.echoes[i] ?? null).map((p, i) => {
            if (!p) return <li key={i} className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-muted">{ui.emptySlot}</li>;
            const e = data.echoes.find((x) => x.id === p.echoId);
            const set = data.sonatas.find((s) => s.id === p.setId);
            const m = target(p.main.stat);
            const setIcon = set && img(`sonata:${set.id}`);
            const mainStat = (
              <>
                <div className="truncate text-sm text-gold-soft/85">{shortStat(p.main.stat)}</div>
                <div className="flex items-center justify-end gap-1 font-display text-xl leading-tight text-gold-soft hires:text-2xl"><StatIcon k={p.main.stat} className="h-5 w-5" />{fmt(p.main.stat, p.main.value)}</div>
              </>
            );
            return (
              <li key={i} className={`flex min-w-0 flex-col overflow-hidden rounded-xl border bg-black/35 ${i === 0 ? 'border-gold/50' : 'border-white/10'}`}>
                <div className="truncate px-2 pt-2 text-center text-xs uppercase tracking-wider text-muted" title={e?.name}>{e?.name}</div>
                {/* below 2K: echo on the left, set and main stat in the corners (as approved at 1080p);
                    2K (`hires:`, 2200+ real screen pixels; index.css): the echo fills the area, cost / set / main stat in a row under it */}
                <div className="relative mx-2 min-h-20 flex-1">
                  {echoImg(p.echoId) && <img src={echoImg(p.echoId)} alt="" className="absolute inset-y-0 left-0 h-full w-[62%] object-contain object-left hires:inset-x-0 hires:w-full hires:object-center" />}
                  <span className="absolute bottom-0 left-0 rounded border border-gold/40 bg-night-900 px-1 text-[0.625rem] font-semibold leading-tight text-gold hires:hidden">{e?.cost}</span>
                  {setIcon && <img src={setIcon} alt={set!.name} title={set!.name} className="absolute right-0 top-1 h-6 w-6 hires:hidden" />}
                  <div {...m} className={`absolute bottom-0 right-0 max-w-[70%] rounded px-1 text-right hires:hidden ${m.className}`}>{mainStat}</div>
                </div>
                <div className="mx-2 hidden items-center justify-between gap-2 border-t border-white/10 pt-1.5 hires:flex">
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded border border-gold/40 bg-night-900 px-1 text-xs font-semibold leading-tight text-gold">{e?.cost}</span>
                    {setIcon && <img src={setIcon} alt={set!.name} title={set!.name} className="h-6 w-6" />}
                  </div>
                  <div {...m} className={`min-w-0 rounded px-1 text-right ${m.className}`}>{mainStat}</div>
                </div>
                <ul className="my-2 flex flex-col gap-1.5 px-2 text-sm hires:text-base">
                  {p.subs.map((s) => {
                    const t = target(s.stat);
                    return (
                      <li key={s.stat} {...t} className={`flex justify-between gap-2 rounded px-2 py-1 ${WEIGHT_ROW[weights[s.stat] ?? 'none']} ${t.className}`}>
                        <span className="flex min-w-0 items-center gap-1.5 text-ink/80"><StatIcon k={s.stat} className="h-4 w-4" /><span className="truncate">{shortStat(s.stat)}</span></span>
                        <span className="tabular font-semibold" style={{ color: rollColor(s.stat, s.value) }} title={rollTitle(s.stat, s.value)}>{fmt(s.stat, s.value)}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center justify-between gap-1 border-t border-white/10 px-3 py-2">
                  <span className="text-xs uppercase tracking-[0.2em] text-muted">{ui.score}</span>
                  {scores[i] && (
                    <span title={i === weakest ? ui.weakestHint : undefined} className={`flex items-center rounded ${i === weakest ? 'ring-1 ring-[#ff6b8b]/70' : ''}`}>
                      {i === weakest && <span className="px-0.5 text-[0.5625rem] text-[#ff9db1]" aria-label={ui.workOnThis}>▼</span>}
                      <EchoScoreBadge s={scores[i]!} size="lg" />
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
    </div>
  );
}

/** The game's icon for a stat; nothing when it wasn't mirrored. */
function StatIcon({ k, className }: { k: StatKey; className: string }) {
  const src = statImg(k);
  return src ? <img src={src} alt="" aria-hidden className={`shrink-0 opacity-85 ${className}`} /> : null;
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
            {pinned && <button onClick={onClear} className="mt-2 text-[0.6875rem] text-muted hover:text-ink">{ui.unpinStat}</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from 'react';
import { motion, type Variants } from 'motion/react';
import data from '../../../data/current';
import { useBuild, useBuilds } from '../../../state/buildStore';
import { ui } from '../../../strings/en';
import { img } from '../../lib/theme';
import { Label, RichText } from '../../components';
import { nextSequence } from './sequence';
import { Pop } from './Pop';
import { ROMAN } from './roman';
import { SequenceWorth } from './SequenceWorth';


/** Where node n sits on the ring around the art: from lower left, over the top, to lower right (in % of the box). */
const START = 215;
const STEP = 50;
const R = 44;
const CY = 52;
const ringPos = (i: number) => {
  const r = ((START - i * STEP) * Math.PI) / 180;
  return { x: 50 + R * Math.cos(r), y: CY - R * Math.sin(r) };
};
// the arc the light runs along, node I to node VI
const ARC = (() => {
  const a = ringPos(0);
  const b = ringPos(5);
  return `M ${a.x} ${a.y} A ${R} ${R} 0 1 1 ${b.x} ${b.y}`;
})();
// the rest of the ring, node VI back to node I along the bottom: drawn when all six are lit
const CLOSE = (() => {
  const a = ringPos(5);
  const b = ringPos(0);
  return `M ${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`;
})();
const CLOSE_TIME = 0.35;
/** seconds the light takes from one node to the next */
const PER_NODE = 0.16;
/** how far along the arc the light is at sequence s (node I = 0, node VI = 1) */
const arcAt = (s: number) => Math.max(0, s - 1) / 5;

const nodeVariants: Variants = {
  on: (delay: number) => ({ boxShadow: '0 0 26px var(--accent)', transition: { delay, duration: 0.5 } }),
  off: (delay: number) => ({ boxShadow: '0 0 0px rgba(0,0,0,0)', transition: { delay, duration: 0.3 } }),
};
const fillVariants: Variants = {
  on: (delay: number) => ({ scale: 1, opacity: 1, transition: { delay, duration: 0.32, ease: 'easeOut' } }),
  off: (delay: number) => ({ scale: 0, opacity: 0, transition: { delay, duration: 0.28, ease: 'easeIn' } }),
};
const iconVariants: Variants = {
  on: (delay: number) => ({ opacity: 1, filter: 'grayscale(0)', transition: { delay, duration: 0.3 } }),
  off: (delay: number) => ({ opacity: 0.4, filter: 'grayscale(1)', transition: { delay, duration: 0.3 } }),
};

/** The six sequence nodes on a ring around the Resonator, the focused node's text, and what each is worth. */
export function SequencesTab({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const update = useBuilds((s) => s.update);
  const c = data.characters.find((x) => x.id === characterId)!;
  const [focus, setFocus] = useState(Math.max(1, build.sequence));
  // the sequence before the last change: the light runs from there, one node after another
  const [last, setLast] = useState({ seq: build.sequence, from: build.sequence });
  if (last.seq !== build.sequence) setLast({ seq: build.sequence, from: last.seq });
  const from = last.from;
  const to = build.sequence;
  const set = (n: number) => {
    update(characterId, (b) => ({ ...b, sequence: nextSequence(b.sequence, n) }));
    setFocus(n);
  };
  /** when node n changes: going up, as the light reaches it; going down, as it drains back past it */
  // leaving S6 the closing segment retracts first: the drain starts when it's back at node VI
  const delayOf = (n: number) => (to >= from ? Math.max(0, n - Math.max(from, 1)) * PER_NODE : Math.max(0, from - n) * PER_NODE + (from === 6 ? CLOSE_TIME : 0));
  const node = c.sequences[focus - 1];
  const art = img(`charArt:${c.id}`) || img(`char:${c.id}`);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_27.5rem] xl:h-full">
      {/* the six nodes on a ring around the Resonator, like the game */}
      <div className="relative mx-auto aspect-square w-full max-w-[37.5rem] xl:h-full xl:w-auto xl:max-w-full xl:self-center">
        {art && <img src={art} alt="" aria-hidden className="pointer-events-none absolute inset-[12%] h-[76%] w-[76%] rounded-full object-cover object-top opacity-80 [mask-image:radial-gradient(circle,black_55%,transparent_72%)]" />}
        <svg viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <circle cx={50} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={0.3} />
          <motion.path d={ARC} fill="none" stroke="var(--accent)" strokeWidth={0.6} strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 1.2px var(--accent))' }}
            initial={false} animate={{ pathLength: arcAt(to), opacity: to ? 1 : 0 }}
            transition={{
              pathLength: { delay: from === 6 && to < 6 ? CLOSE_TIME : 0, duration: Math.abs(arcAt(to) - arcAt(from)) * 5 * PER_NODE + 0.001, ease: 'linear' },
              opacity: { delay: to ? 0 : Math.max(0, from - 1) * PER_NODE + (from === 6 ? CLOSE_TIME : 0), duration: 0.2 },
            }} />
          {/* S6: the light runs on from node VI and closes the circle */}
          <motion.path d={CLOSE} fill="none" stroke="var(--accent)" strokeWidth={0.6} strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 1.2px var(--accent))' }}
            initial={false} animate={{ pathLength: to === 6 ? 1 : 0, opacity: to === 6 ? 1 : 0 }}
            transition={to === 6
              ? { pathLength: { delay: Math.abs(arcAt(6) - arcAt(from)) * 5 * PER_NODE, duration: CLOSE_TIME, ease: 'easeOut' }, opacity: { delay: Math.abs(arcAt(6) - arcAt(from)) * 5 * PER_NODE, duration: 0.05 } }
              : { pathLength: { duration: CLOSE_TIME, ease: 'easeIn' }, opacity: { delay: CLOSE_TIME, duration: 0.05 } }} />
        </svg>
        {c.sequences.map((s, i) => {
          const n = i + 1;
          const lit = n <= to;
          const icon = img(`seq:${c.id}-${n}`);
          const pos = ringPos(i);
          const delay = delayOf(n);
          return (
            <div key={n} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
              <Pop lit={lit} delay={delay}>
              <motion.button onClick={() => set(n)} onMouseEnter={() => setFocus(n)} onFocus={() => setFocus(n)}
                aria-pressed={lit} aria-label={`S${n} ${s.name}`} title={s.name}
                variants={nodeVariants} custom={delay} initial={false} animate={lit ? 'on' : 'off'} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                style={{ transitionDelay: `${delay}s` }}
                className={`relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 bg-black/60 transition-colors duration-300 sm:h-20 sm:w-20 ${lit ? 'border-[var(--accent)]' : 'border-white/15'} ${focus === n ? 'ring-2 ring-gold/60 ring-offset-2 ring-offset-transparent' : ''}`}>
                {/* the fill grows from the centre as the node lights, and shrinks back as it drains */}
                <motion.span aria-hidden variants={fillVariants} custom={delay} initial={false} animate={lit ? 'on' : 'off'}
                  className="absolute inset-0 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent)_55%,#0b1020)_0%,color-mix(in_oklab,var(--accent)_25%,#0b1020)_70%)]" />
                {icon
                  ? <motion.img src={icon} alt="" variants={iconVariants} custom={delay} initial={false} animate={lit ? 'on' : 'off'} className="relative h-3/4 w-3/4 object-contain" />
                  : <span className={`relative font-display text-lg ${lit ? 'text-ink' : 'text-muted'}`}>{ROMAN[i]}</span>}
              </motion.button>
              </Pop>
              <span style={{ transitionDelay: `${delay}s` }} className={`font-display text-xs transition-colors duration-300 ${lit ? 'text-ink' : 'text-muted'}`}>{ROMAN[i]}</span>
            </div>
          );
        })}
      </div>

      <div className="space-y-5 xl:flex xl:min-h-0 xl:flex-col xl:gap-5 xl:space-y-0">
        {/* always the full height, whichever node is shown */}
        <div className="rounded-xl border border-white/10 bg-black/30 p-5 xl:min-h-[14rem] xl:flex-1 xl:overflow-y-auto scroll-thin [scrollbar-gutter:stable]">
          <Label className="mb-1">{ui.sequence} {ROMAN[focus - 1]} · {focus <= build.sequence ? ui.seqActive : ui.seqLocked}</Label>
          <div className="mb-3 font-display text-xl">{node.name}</div>
          <RichText text={node.description} className="text-sm text-ink/85" />
        </div>
        <div className="xl:max-h-[55%] xl:shrink-0 xl:overflow-y-auto xl:pr-2 scroll-thin">
          <SequenceWorth characterId={characterId} focus={focus} onFocus={setFocus} />
        </div>
      </div>
    </div>
  );
}

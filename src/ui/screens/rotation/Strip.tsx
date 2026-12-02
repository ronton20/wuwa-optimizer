import { useContext, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';
import type { Rotation, SimResult } from '../../../engine/rotation/sim';
import type { Build } from '../../../engine/types';
import { ui } from '../../../strings/en';
import { char, ColorCtx, fmt, moved, moveIcon, skillIcon } from './rotationUi';

let nextStepKey = 0;
const SLIDE = { type: 'spring', stiffness: 700, damping: 42, mass: 0.6 } as const;

/** The rotation as a row of circles: click to select, drag to reorder, right-click to remove. */
export function Strip({ rot, result, builds, selected, hover, onSelect, onHover, onRemove, onMove }: {
  rot: Rotation; result: SimResult; builds: Record<number, Build>; selected: number | null; hover: number | null; onSelect: (i: number) => void; onHover: (i: number | null) => void; onRemove: (i: number) => void;
  onMove: (from: number, to: number) => void;
}) {
  const color = useContext(ColorCtx);
  const olRef = useRef<HTMLOListElement>(null);
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const [drag, setDrag] = useState<{ from: number; to: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  // keys that follow a step when it's dragged, so the slide animates the right circle; new keys when steps are added / removed
  const [stepKeys, setStepKeys] = useState<number[]>([]);
  let keys = stepKeys;
  if (keys.length !== rot.steps.length) { keys = rot.steps.map(() => nextStepKey++); setStepKeys(keys); }
  const order = drag ? moved(rot.steps.length, drag.from, drag.to) : rot.steps.map((_, i) => i);

  const startDrag = (e: ReactPointerEvent, from: number) => {
    if (e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY;
    let to = from, started = false;
    // slot centres (relative to the strip), measured at rest; slots keep their places while circles slide between them
    let slots: { x: number; y: number }[] = [];
    dragged.current = false;
    const move = (ev: PointerEvent) => {
      const box = olRef.current!.getBoundingClientRect();
      if (!started) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
        started = dragged.current = true;
        onHover(null);
        slots = rot.steps.map((_, k) => {
          const r = buttons.current.get(k)!.getBoundingClientRect();
          return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
        });
      }
      const px = ev.clientX - box.left, py = ev.clientY - box.top;
      // nearest slot; rows count 3× so a wrapped strip prefers the row the pointer is on
      let dist = Infinity;
      slots.forEach((c, k) => { const d = (c.x - px) ** 2 + 9 * (c.y - py) ** 2; if (d < dist) { dist = d; to = k; } });
      setDrag({ from, to, x: ev.clientX, y: ev.clientY });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (started && to !== from) {
        setStepKeys(moved(rot.steps.length, from, to).map((k) => keys[k]));
        onMove(from, to);
      }
      setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const view = (i: number) => {
    const s = rot.steps[i];
    const moves = result.moves.filter((m) => m.step === i);
    const press = moves.find((m) => m.via === 'press');
    const label = press?.move.label ?? s.button;
    return { s, moves, label, icon: press ? moveIcon(s.char, press.move, builds[s.char]) : '', warn: moves.some((m) => m.warn.length) };
  };
  const ghost = drag && view(drag.from);
  return (
    <div>
      <ol ref={olRef} className={`relative flex max-h-64 select-none flex-wrap items-center gap-y-3 overflow-y-auto py-1 scroll-thin ${drag ? 'cursor-grabbing' : ''}`}>
        {order.map((i, pos) => {
          const { s, label, icon, warn } = view(i);
          // switch markers belong to the slot, not the circle: they stay put while circles slide past
          const swap = result.swaps[pos];
          const lifted = drag?.from === i;
          const on = !drag && (selected === i || hover === i);
          return (
            <motion.li key={keys[i]} layout="position" transition={SLIDE} className="flex items-center">
              {pos > 0 && (swap
                ? <span className="mx-1.5 flex items-center gap-1 text-[0.625rem] text-muted" title={swap === 'intro' ? 'Switch with full Concerto: Outro → Intro' : 'Switch without Outro / Intro (Concerto not full)'}>
                    <span className="h-px w-3 bg-white/20" />
                    {swap === 'intro' ? <img src={skillIcon(rot.steps[pos].char, 'Intro')} alt="Intro" className="h-4 w-4 opacity-80" /> : <span>⇄</span>}
                    <span className="h-px w-3 bg-white/20" />
                  </span>
                : <span className="mx-0.5 text-white/20">›</span>)}
              <button ref={(el) => { if (el) buttons.current.set(i, el); else buttons.current.delete(i); }}
                onPointerDown={(e) => startDrag(e, i)}
                onClick={() => { if (dragged.current) { dragged.current = false; return; } onSelect(i); }}
                onContextMenu={(e) => { e.preventDefault(); onRemove(i); }} onMouseEnter={() => !drag && onHover(i)} onMouseLeave={() => !drag && onHover(null)} aria-label={label} title={drag ? undefined : `${label}\n${ui.removeHint}`}
                className={`relative grid h-11 w-11 touch-none place-items-center rounded-full border-2 bg-night-900 transition ${on ? 'scale-110' : ''} ${lifted ? 'border-dashed opacity-30' : 'cursor-grab'}`}
                style={{ borderColor: on || lifted ? color(s.char) : `color-mix(in oklab, ${color(s.char)} 45%, transparent)`, boxShadow: on ? `0 0 14px color-mix(in oklab, ${color(s.char)} 55%, transparent)` : undefined }}>
                {icon ? <img src={icon} alt="" draggable={false} className="h-7 w-7 object-contain" /> : <span className="font-display text-sm">{label[0]}</span>}
                {warn && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-fusion" />}
              </button>
            </motion.li>
          );
        })}
      </ol>
      {/* the step being dragged, under the pointer */}
      {drag && ghost && (
        <motion.div initial={{ scale: 1 }} animate={{ scale: 1.18 }} transition={{ type: 'spring', stiffness: 900, damping: 30 }}
          className="pointer-events-none fixed z-50 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 bg-night-900"
          style={{ left: drag.x, top: drag.y, borderColor: color(ghost.s.char), boxShadow: `0 10px 28px rgba(0,0,0,.55), 0 0 18px color-mix(in oklab, ${color(ghost.s.char)} 60%, transparent)` }}>
          {ghost.icon ? <img src={ghost.icon} alt="" className="h-7 w-7 object-contain" /> : <span className="font-display text-sm">{ghost.label[0]}</span>}
        </motion.div>
      )}
      {/* the name of the hovered move, typed like the "Every move" list */}
      <div className="mt-2 h-5 text-sm">
        {hover !== null && rot.steps[hover] && (() => {
          const ms = result.moves.filter((m) => m.step === hover);
          const press = ms.find((m) => m.via === 'press');
          return (
            <span>
              <span className="text-muted">#{hover + 1} · {char(rot.steps[hover].char).name} · </span>{press?.move.label}
              {press && <span className="text-muted"> · {fmt(press.damage)}</span>}
              {ms.flatMap((m) => m.warn).map((w) => <span key={w} className="ml-2 text-fusion">⚠ {w}</span>)}
            </span>
          );
        })()}
      </div>
    </div>
  );
}

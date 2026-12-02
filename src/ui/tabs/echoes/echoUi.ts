// Shared by the Echoes tab's parts: formatting, lookups, new pieces, drag and drop.
import data from '../../../data/current';
import type { Echo, StatKey } from '../../../data/types';
import type { StatWeight } from '../../../engine';
import type { DragEvent } from 'react';
import type { EchoPiece } from '../../../engine/types';
import type { EchoSource } from '../../../state/buildStore';
import { echoImg } from '../../lib/theme';

export type Weights = Record<string, StatWeight>;

export const MAX_COST = 12;
export const SLOTS = 5;
export const FLAT = new Set<StatKey>(['atk', 'hp', 'def']);
export const fmt = (stat: StatKey, v: number) => (FLAT.has(stat) ? `${v}` : `${v.toFixed(1)}%`);
export const echoById = (id: number) => data.echoes.find((e) => e.id === id);
export const costOf = (p?: EchoPiece) => (p ? echoById(p.echoId)?.cost ?? 0 : 0);
export const SETS_BY_NAME = [...data.sonatas].sort((a, b) => a.name.localeCompare(b.name));

/** New piece for an echo: its first set and main stat, no substats (keeps the old ones where they fit, given `prev`). */
export function pieceFor(echo: Echo, prev?: EchoPiece): EchoPiece {
  const mains = data.echoStats.main[String(echo.cost) as '1' | '3' | '4'];
  return {
    echoId: echo.id,
    setId: prev && echo.sets.includes(prev.setId) ? prev.setId : echo.sets[0],
    main: prev && mains.some((m) => m.stat === prev.main.stat) ? mains.find((m) => m.stat === prev.main.stat)! : mains[0],
    subs: prev?.subs ?? [],
  };
}

/** drag an echo from your echoes onto a slot to equip it */
export const DRAG_TYPE = 'application/x-wuwa-echo';

/** Start dragging an echo: its key in the drag data, and a round icon (like a slot) under the pointer. */
export function startDrag(ev: DragEvent, key: string, echoId: number) {
  ev.dataTransfer.setData(DRAG_TYPE, key);
  ev.dataTransfer.effectAllowed = 'move';
  const src = echoImg(echoId);
  if (!src) return;
  const ghost = document.createElement('div');
  ghost.style.cssText = 'position:fixed;top:-200px;left:-200px;width:64px;height:64px;border-radius:9999px;overflow:hidden;border:2px solid var(--color-gold);background:#0b1020';
  const pic = document.createElement('img');
  pic.src = src;
  pic.style.cssText = 'width:100%;height:100%;object-fit:cover';
  ghost.appendChild(pic);
  document.body.appendChild(ghost);
  ev.dataTransfer.setDragImage(ghost, 32, 32);
  // the browser copies the drag image right away
  setTimeout(() => ghost.remove());
}

/** An echo in the inventory: a spare one in the bank, or one another build wears. */
export type Item = { key: string; piece: EchoPiece; from: EchoSource; owner?: number };

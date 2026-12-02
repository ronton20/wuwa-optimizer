// Small helpers shared by the rotation screen's parts.
import { createContext } from 'react';
import data from '../../../data/current';
import type { SkillKind } from '../../../data/types';
import { skillOfRow, type Move } from '../../../engine/rotation/machine';
import type { Build } from '../../../engine/types';
import { echoImg, ELEMENT_COLOR, img } from '../../lib/theme';

export const uid = () => Math.random().toString(36).slice(2, 10);
export const char = (id: number) => data.characters.find((c) => c.id === id)!;
/** Team members get distinct colors (a team is often one element); the first keeps its element color. */
export const SLOT = ['', '#e6b85c', '#c48cff'];
export const ColorCtx = createContext((id: number) => ELEMENT_COLOR[char(id).element]);
export const fmt = (n: number) => Math.round(n).toLocaleString();
export const secs = (n: number) => `${n.toFixed(1)}s`;
/** "Heavy Attack - Bitterfrost: Foreclaimed Self" → "Bitterfrost: Foreclaimed Self" */
export const bare = (label: string) => label.replace(/^(Normal Attack|Basic Attack|Heavy Attack|Resonance Skill|Resonance Liberation|Forte Circuit|Intro Skill|Outro Skill) - /, '');

export function skillIcon(charId: number, kind: SkillKind) {
  const s = char(charId).skills.find((x) => x.kind === kind);
  return s ? img(`skill:${s.id}`) : '';
}
/** The icon of what actually happens: the skill its first row comes from. */
export function moveIcon(charId: number, move: Move, build?: Build) {
  if (move.timing === 'echo') { const e = build?.echoes[0]; return e ? echoImg(e.echoId) : ''; }
  const hud = move.icon ? img(`hud:${charId}:${move.icon}`) : '';
  if (hud) return hud;
  const s = move.rows[0] && skillOfRow(char(charId), move.rows[0]);
  return s ? img(`skill:${s.id}`) : skillIcon(charId, move.kind);
}

/** Step indices 0..n-1 with the one at `from` moved to `to`. */
export function moved(n: number, from: number, to: number) {
  const o = Array.from({ length: n }, (_, i) => i);
  o.splice(from, 1);
  o.splice(to, 0, from);
  return o;
}

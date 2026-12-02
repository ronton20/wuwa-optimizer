import type { Character, SkillKind, StatNode } from '../../data/types';

/**
 * In-game Forte layout: five columns (Normal, Skill, Forte, Liberation, Intro).
 * Each non-Forte column has its skill at the bottom and two stat nodes above it (tree indices 9-12 below 13-16);
 * the Forte column has the two inherent skills above it (tree indices 4, 5).
 */
export const COLUMNS: { kind: SkillKind; skill: number; above: [number, number] | 'inherents' }[] = [
  { kind: 'Normal', skill: 1, above: [9, 13] },
  { kind: 'Skill', skill: 2, above: [10, 14] },
  { kind: 'Forte', skill: 7, above: 'inherents' },
  { kind: 'Liberation', skill: 3, above: [11, 15] },
  { kind: 'Intro', skill: 6, above: [12, 16] },
];
export const skillAt = (c: Character, index: number) => c.skills.find((s) => s.treeIndex === index);
export const nodeAt = (c: Character, index: number) => c.statNodes.find((n) => n.index === index);
export const nodeIconKey = (n: StatNode) => `node:${n.icon.split('/').pop()!.split('.')[0]}` as const;

import { resources } from '../define';

/**
 * Lynae's resources (Forte text). The data has no per-hit gains for any of them: the text gives the Intro's 100
 * Overflow, Spark Collision turning 120 Overflow into 120 Lumiflow (15 Overflow → 12.5% every 0.2s), 40 Lumiflow per
 * Polychrome Leap and 1 True Color per Leap. The rest (Basic / Skill Overflow, Lumiflow from Parade moves) are
 * estimates on the lines (skills.ts), set so Prydwen's rotation (Intro → Skill → Liberation → Spark Collision) works.
 */
export const Resource = resources({
  Overflow: { label: 'Overflow', max: 120 },
  Lumiflow: { label: 'Lumiflow', max: 120 },
  TrueColor: { label: 'True Color', max: 3 },
});
export type ResourceName = keyof typeof Resource;

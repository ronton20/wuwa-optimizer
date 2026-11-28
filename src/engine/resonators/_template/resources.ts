import { resources } from '../define';

/**
 * Template's resources: what the rotation machine tracks and the rotation buttons show.
 *   key        where the machine keeps it (default: the name with a lower-case first letter)
 *   max        its limit; the machine never goes past it
 *   dataSlot   when the game data has each hit's gain (`npm run kit` prints gauge[slot] per hit): which slot
 *   dataScale  when the data stores it ×100
 * What each skill line gives or costs goes on the line (skills.ts: gains / spends), not here.
 */
export const Resource = resources({
  // the data has it: Basic Attack hits, gauge slot 0
  TemplateCharge: { label: 'Template Charge', max: 100, dataSlot: 0 },
  // the data doesn't: what each line gives is in skills.ts (say where each number came from there)
  TemplateStacks: { label: 'Template Stacks', max: 3 },
});
export type ResourceName = keyof typeof Resource;

import { resources } from '../define';

/** Hiyuki's resources: what the rotation machine tracks and the rotation buttons show. */
export const Resource = resources({
  Dedication: { label: 'Dedication', max: 300 },
  // Basic / Heavy / mid-air / Dodge hits in Foreclaimed Self restore it: the game data's gauge slot 1
  Frostheart: { label: 'Frostheart', max: 300, dataSlot: 1 },
  FrosthardenIai: { key: 'iai', label: 'Frostharden Iai', max: 3 },
  WhiteoutBitterfrost: { key: 'bitterfrost', label: 'Whiteout Bitterfrost', max: 3 },
  SnowforgedBlade: { key: 'blades', label: 'Snowforged Blade', max: 3 },
});
export type ResourceName = keyof typeof Resource;

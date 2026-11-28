import { resources } from '../define';

/**
 * Mornye's resources: what the rotation machine tracks and the rotation buttons show. Neither is in the damage data
 * and the text gives no numbers: each move's gain in skills.ts is an estimate, so Basic 1-4 fills Rest Mass Energy and
 * Wide Field Basic 1-3 + Distributed Array fill Relative Momentum. Replace from a recording.
 */
export const Resource = resources({
  RestMassEnergy: { key: 'rest', label: 'Rest Mass Energy', max: 100 },
  RelativeMomentum: { key: 'momentum', label: 'Relative Momentum', max: 100 },
});
export type ResourceName = keyof typeof Resource;

import { DEFAULT_ENEMY } from '../../engine';
import type { Enemy } from '../../engine/types';

/** The enemy a build / team fights, with the defaults filled in. */
export const enemyOf = (b: { enemy?: Enemy }): Enemy => ({ level: b.enemy?.level ?? DEFAULT_ENEMY.level, res: { ...DEFAULT_ENEMY.res, ...b.enemy?.res } });

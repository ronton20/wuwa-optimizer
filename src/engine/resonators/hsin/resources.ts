import { resources } from '../define';

/**
 * Hsin's resources: what the rotation machine tracks and the rotation buttons show. Neither is in the damage data and
 * the kit gives only some casts' numbers (Intro +60 Answering Heart, the Modular Heartlock collapse +150, the Unison
 * Intro into Illumining Form 300); the rest in skills.ts are estimates, set so Intro + Basic 1-4 + Skill fills
 * Answering Heart and one Illumining string + Skill + the Heartlock collapse fills Illumining Heart. Replace from a
 * recording.
 */
export const Resource = resources({
  AnsweringHeart: { key: 'answer', label: 'Answering Heart', max: 100 },
  IlluminingHeart: { key: 'illum', label: 'Illumining Heart', max: 300 },
});
export type ResourceName = keyof typeof Resource;

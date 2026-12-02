import { img } from '../../lib/theme';

/** A weapon's picture, centred. The game's weapon images are wide (732×392) with the weapon in the right half,
 *  so this shows the square at their right edge. Size it with `className` (it fills its height). */
export function WeaponArt({ id, className = '' }: { id: number; className?: string }) {
  const src = img(`weapon:${id}`);
  if (!src) return null;
  return (
    <span className={`relative block aspect-square overflow-hidden ${className}`}>
      <img src={src} alt="" loading="lazy" className="absolute right-0 top-0 h-full w-auto max-w-none" />
    </span>
  );
}

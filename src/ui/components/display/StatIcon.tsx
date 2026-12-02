import { statImg } from '../../lib/theme';

/** The game's icon for a stat; nothing when it wasn't mirrored. */
export function StatIcon({ stat, className = '' }: { stat: string; className?: string }) {
  const src = statImg(stat);
  return src ? <img src={src} alt="" aria-hidden className={`shrink-0 opacity-85 ${className}`} /> : null;
}

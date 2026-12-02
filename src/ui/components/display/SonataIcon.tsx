import { img } from '../../lib/theme';

/** A sonata set's icon; nothing when it wasn't mirrored. */
export function SonataIcon({ id, className = 'h-4 w-4', title }: { id: number; className?: string; title?: string }) {
  const src = img(`sonata:${id}`);
  return src ? <img src={src} alt={title ?? ''} title={title} className={className} /> : null;
}

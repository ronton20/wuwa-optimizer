import type { CSSProperties } from 'react';
import data from '../../../data/current';
import { ELEMENT_COLOR, img } from '../../lib/theme';

/** A Resonator's round head icon (or their initial in their element colour). Size, border and ring via `className` / `style`. */
export function CharacterAvatar({ id, className = 'h-8 w-8', style, alt = '' }: { id: number; className?: string; style?: CSSProperties; alt?: string }) {
  const c = data.characters.find((x) => x.id === id);
  const src = img(`char:${id}`);
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`} style={style}>
      {src
        ? <img src={src} alt={alt} loading="lazy" draggable={false} className="h-full w-full object-cover" />
        : <span className="font-display" style={{ color: c ? ELEMENT_COLOR[c.element] : undefined }}>{c?.name[0]}</span>}
    </span>
  );
}

import type { Echo } from '../../../data/types';
import { echoImg } from '../../lib/theme';
import type { EchoScore } from '../../../engine';
import { CharacterAvatar, CostBadge, EchoScoreBadge, SonataIcon } from '../../components';
import { startDrag } from './echoUi';

/** One echo tile: art, cost, set icons, and who wears it. */
export function EchoTile({ echo, sets, owner, title, selected, onClick, dragKey, score }: { echo: Echo; sets: number[]; owner?: number; title: string; selected?: boolean; onClick: () => void; dragKey?: string; score?: EchoScore | null }) {
  return (
    <button onClick={onClick} title={title} aria-label={title} aria-pressed={selected}
      draggable={!!dragKey} onDragStart={dragKey ? (ev) => startDrag(ev, dragKey, echo.id) : undefined}
      className={`relative block w-full overflow-hidden rounded-lg border bg-gradient-to-b from-white/5 to-black/40 transition hover:border-[var(--accent)] ${selected ? 'border-[var(--accent)]' : 'border-white/10'}`}>
      {echoImg(echo.id) ? <img src={echoImg(echo.id)} alt="" loading="lazy" draggable={false} className="pointer-events-none aspect-square w-full object-cover" /> : <div className="aspect-square" />}
      <CostBadge className="absolute bottom-1 right-1">{echo.cost}</CostBadge>
      <span className="absolute bottom-1 left-1 flex gap-0.5">
        {sets.slice(0, 3).map((id) => <SonataIcon key={id} id={id} className="h-4 w-4 rounded-full bg-night-900/90" />)}
      </span>
      {score && <span className="absolute right-1 top-1"><EchoScoreBadge s={score} solid /></span>}
      {owner !== undefined && <CharacterAvatar id={owner} className="absolute left-1 top-1 h-6 w-6 border border-white/30 bg-night-900 text-[0.625rem]" />}
    </button>
  );
}

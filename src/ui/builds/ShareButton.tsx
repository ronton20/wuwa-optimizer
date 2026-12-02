import { useEffect, useState } from 'react';
import { useBuild } from '../../state/buildStore';
import { shareUrl } from '../../state/share';
import { ui } from '../../strings/en';
import { Button, Input, Popover } from '../components';

/** Copies a link to the current build; shows a short confirmation (or the link itself if copying is blocked). */
export function ShareButton({ characterId }: { characterId: number }) {
  const build = useBuild(characterId);
  const [msg, setMsg] = useState<{ text: string; link?: string } | null>(null);
  useEffect(() => {
    if (!msg || msg.link) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  const share = async () => {
    const link = shareUrl(build);
    try {
      await navigator.clipboard.writeText(link);
      setMsg({ text: ui.shareCopied });
    } catch {
      setMsg({ text: ui.shareFailed, link });
    }
  };
  return (
    <div className="relative">
      <Button onClick={share} className="flex h-9 items-center gap-1.5">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6.5 9.5l3-3M7 4.5l1.3-1.3a2.5 2.5 0 013.5 3.5L10.5 8M9 11.5l-1.3 1.3a2.5 2.5 0 01-3.5-3.5L5.5 8" /></svg>
        {ui.share}
      </Button>
      <Popover open={!!msg} role="status" className="w-[min(92vw,21.25rem)] p-3 text-xs">
        {msg?.text}
        {msg?.link && (
          <>
            <Input readOnly value={msg.link} onFocus={(e) => e.target.select()} className="mt-2 w-full !py-1 !text-xs" />
            <Button variant="ghost" size="xs" className="mt-2 !px-0" onClick={() => setMsg(null)}>OK</Button>
          </>
        )}
      </Popover>
    </div>
  );
}

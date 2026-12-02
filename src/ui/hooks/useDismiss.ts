import { useEffect, type RefObject } from 'react';

/** While `active`, Escape calls `close`; with `inside`, so does a click outside that element. */
export function useDismiss(active: boolean, close: (() => void) | undefined, inside?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active || !close) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const away = (e: MouseEvent) => { if (inside && !inside.current?.contains(e.target as Node)) close(); };
    window.addEventListener('keydown', esc);
    window.addEventListener('mousedown', away);
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('mousedown', away); };
  }, [active, close, inside]);
}

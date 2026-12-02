import type { ReactNode } from 'react';

const TAG_CLASS: Record<string, string> = {
  Highlight: 'text-gold', Title: 'text-gold-soft font-semibold',
  Wind: 'text-aero', Ice: 'text-glacio', Fire: 'text-fusion', Thunder: 'text-electro', Light: 'text-spectro', Dark: 'text-havoc',
};

/** Renders game text with [c=Name]…[/c] colour tags and line breaks. */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const parts: ReactNode[] = [];
  const re = /\[c=([A-Za-z]+)\]([\s\S]*?)\[\/c\]/g;
  let last = 0, i = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<span key={i++} className={TAG_CLASS[m[1]] ?? 'text-gold'}>{m[2]}</span>);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return <p className={`whitespace-pre-line leading-relaxed ${className}`}>{parts}</p>;
}

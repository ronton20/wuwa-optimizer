import type { ButtonHTMLAttributes, ReactNode } from 'react';

const SIZE = { sm: 'h-7 w-7', md: 'h-8 w-8', lg: 'h-9 w-9 text-lg' };

/** A round button holding one glyph or icon; `label` is its tooltip and accessible name. */
export function IconButton({ label, size = 'lg', className = '', children, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string; size?: keyof typeof SIZE; children: ReactNode;
}) {
  return (
    <button type="button" title={label} aria-label={label} {...rest}
      className={`flex shrink-0 items-center justify-center rounded-full border border-white/15 leading-none transition hover:border-gold disabled:pointer-events-none disabled:opacity-30 ${SIZE[size]} ${className}`}>
      {children}
    </button>
  );
}

import type { InputHTMLAttributes, Ref } from 'react';

const SIZE = { sm: 'h-8 px-2 text-xs', md: 'px-3 py-1.5 text-sm' };

/** The app's text / number field. Numbers get tabular digits, right-aligned. `round` for pill-shaped search boxes. */
export function Input({ size = 'md', round = false, className = '', type = 'text', ref, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  size?: keyof typeof SIZE; round?: boolean; ref?: Ref<HTMLInputElement>;
}) {
  return (
    <input ref={ref} type={type} {...rest}
      className={`min-w-0 border border-white/10 bg-black/30 outline-none transition-colors focus:border-[var(--accent)] disabled:opacity-40 ${round ? 'rounded-full' : 'rounded-lg'} ${type === 'number' ? 'tabular text-right' : ''} ${SIZE[size]} ${className}`} />
  );
}

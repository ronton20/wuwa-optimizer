import type { ButtonHTMLAttributes } from 'react';

type Variant = 'outline' | 'primary' | 'gold' | 'danger' | 'ghost';
type Size = 'xs' | 'sm' | 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  /** the default: a thin outline that lights gold on hover */
  outline: 'border border-white/15 hover:border-gold',
  /** the main action of a dialog / panel, filled with the element accent */
  primary: 'border border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_25%,transparent)] hover:bg-[color-mix(in_oklab,var(--accent)_40%,transparent)]',
  /** team actions (Optimize Builds) */
  gold: 'border border-gold/50 bg-gold/10 text-gold-soft hover:border-gold hover:text-gold',
  /** delete / remove: turns red on hover */
  danger: 'border border-white/15 text-muted hover:border-fusion hover:text-fusion',
  /** text only */
  ghost: 'text-muted hover:text-ink',
};
const SIZE: Record<Size, string> = {
  xs: 'px-2.5 py-0.5 text-xs',
  sm: 'px-3 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-5 py-2 font-display text-sm tracking-wide',
};

/** The app's button: a pill by default, `shape="box"` for the square-cornered ones in panels. */
export function Button({ variant = 'outline', size = 'md', shape = 'pill', className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant; size?: Size; shape?: 'pill' | 'box';
}) {
  return (
    <button type={type} {...rest}
      className={`${shape === 'pill' ? 'rounded-full' : 'rounded-lg'} transition disabled:pointer-events-none disabled:opacity-30 ${VARIANT[variant]} ${SIZE[size]} ${className}`} />
  );
}

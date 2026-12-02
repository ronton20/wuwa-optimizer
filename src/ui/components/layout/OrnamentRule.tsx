import './OrnamentRule.css';

/** Thin divider with a small gold diamond in the middle, like the in-game menus. Width / margins via `className`. */
export function OrnamentRule({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`ornament-rule ${className}`} />;
}
